// STARLIMS ExtJS Automation Helper Library
// Clean, professional version with logging and advanced utility functions.

// STARLIMS ExtJS Automation Helper Library
// Note: Designed for Playwright + ExtJS-based STARLIMS UI automation
// Provides stable utilities for dialogs, grids (locked + scrollable), masks, waiting, buttons, and selectors.

module.exports = {
  waitForExtJsReady,
  waitForNoMask,
  getComponentByAutomationId,
  clickExtJsButton,
  waitForGridReady,
  getGridMeta,
  findRowByFieldValue,
  clickGridCell,
  clickGridRowByValue,
  waitForGridAlignment,
  scrollGrid
};

async function waitForExtJsReady(page) {
  await page.waitForFunction(() => {
    if (!window.Ext) return false;
    if (!Ext.isReady) return false;
    if (Ext.Ajax.isLoading()) return false;
    return true;
  });
}

async function waitForNoMask(page) {
  await page.waitForFunction(() => {
    const masks = document.querySelectorAll('.x-mask, .x-mask-msg');
    return masks.length === 0;
  });
}

async function getComponentByAutomationId(page, automationId) {
  return await page.evaluate((automationId) => {
    return Ext.ComponentQuery.query(`[automation-id="${automationId}"]`)[0] ? true : false;
  }, automationId);
}

async function clickExtJsButton(page, automationId) {
  await waitForExtJsReady(page);
  await waitForNoMask(page);

  const locator = page.locator(`[automation-id="${automationId}"]`);
  await locator.waitFor({ state: 'visible' });
  await locator.click({ force: true });

  await waitForExtJsReady(page);
  await waitForNoMask(page);
}

async function waitForGridReady(page, automationId) {
  await waitForExtJsReady(page);
  await waitForNoMask(page);

  await page.waitForFunction((automationId) => {
    const cmp = Ext.ComponentQuery.query(`[automation-id="${automationId}"]`)[0];
    if (!cmp || !cmp.getStore()) return false;
    return !cmp.getStore().isLoading();
  }, automationId);

  await waitForGridAlignment(page, automationId);
}

async function getGridMeta(page, automationId) {
  return await page.evaluate((automationId) => {
    const cmp = Ext.ComponentQuery.query(`[automation-id="${automationId}"]`)[0];
    if (!cmp) return null;

    const colMgr = cmp.getColumnManager();
    const cols = colMgr.getColumns().map(col => ({
      id: col.getItemId(),
      text: col.text,
      dataIndex: col.dataIndex,
      locked: !!col.locked,
      hidden: !!col.hidden
    }));

    return { columns: cols };
  }, automationId);
}

async function waitForGridAlignment(page, automationId) {
  await page.waitForFunction((automationId) => {
    const root = document.querySelector(`[automation-id="${automationId}"]`);
    if (!root) return false;

    const lockedHeader = root.querySelector('.x-grid-locked .x-grid-header-ct');
    const normalHeader = root.querySelector('.x-grid-scrollable .x-grid-header-ct');

    if (!lockedHeader || !normalHeader) return false;

    const lockedHeight = lockedHeader.offsetHeight;
    const normalHeight = normalHeader.offsetHeight;

    return lockedHeight > 0 && lockedHeight === normalHeight;
  }, automationId);
}

async function scrollGrid(page, automationId, pixels) {
  const scrollable = page.locator(`[automation-id="${automationId}"] .x-grid-scrollable .x-grid-view`);
  await scrollable.evaluate((el, y) => { el.scrollTop += y; }, pixels);
  await waitForGridAlignment(page, automationId);
}

async function findRowByFieldValue(page, automationId, field, value) {
  return await page.evaluate(({ automationId, field, value }) => {
    const cmp = Ext.ComponentQuery.query(`[automation-id="${automationId}"]`)[0];
    if (!cmp) return -1;

    const store = cmp.getStore();
    return store.findExact(field, value);
  }, { automationId, field, value });
}

async function clickGridCell(page, automationId, rowIndex, dataIndex) {
  await waitForGridReady(page, automationId);

  await page.evaluate(({ automationId, rowIndex, dataIndex }) => {
    const cmp = Ext.ComponentQuery.query(`[automation-id="${automationId}"]`)[0];
    const view = cmp.getView();
    const row = view.getRow(rowIndex);
    const cell = view.getCell(rowIndex, cmp.getColumnManager().indexOfKey(dataIndex));

    cell.click();
  }, { automationId, rowIndex, dataIndex });
}

async function clickGridRowByValue(page, automationId, field, value) {
  const rowIndex = await findRowByFieldValue(page, automationId, field, value);

  if (rowIndex < 0) {
    throw new Error(`Row not found in grid ${automationId} for ${field}=${value}`);
  }

  await clickGridCell(page, automationId, rowIndex, field);
}

// ==============================
// ADVANCED ERROR HANDLING UTILITIES
// ==============================

// Detects ANY ExtJS/STARLIMS popup window regardless of structure
async function detectAnyPopup(page) {
  return await page.evaluate(() => {
    if (!window.Ext) return false;
    const wins = Ext.WindowManager ? Ext.WindowManager.getActive() : null;
    return !!wins;
  });
}

// Capture screenshot + metadata for debugging before closing popup
async function captureErrorContext(page, label = "popup_error") {
  try {
    await page.screenshot({ path: `${label}.png`, fullPage: true });
  } catch {}
}

// Close any popup using ExtJS APIs (universal handler)
async function forceCloseAllPopups(page) {
  await page.evaluate(() => {
    if (!window.Ext) return;
    const wins = Ext.WindowManager ? Ext.WindowManager.zIndexStack : [];
    if (wins && wins.items) {
      wins.items.forEach(w => {
        try { w.hide(); } catch(e) {}
      });
    }
  });
}

// Close error message + capture context + retry interactions
async function closeAllErrors(page, log = false) {
  if (log) await captureErrorContext(page, "error_detected");
  await closeExtJsErrorMessages(page);
  await forceCloseAllPopups(page);
  await waitForExtJsReady(page);
  await waitForNoMask(page);
}

// ==============================
// WRAP ACTION (AUTO ERROR HANDLING WRAPPER)
// ==============================

// Automatically wraps any interaction with:
// - pre-cleanup
// - try action
// - on failure: detect popup, capture screenshot, close, retry
async function wrapAction(page, actionFn, description = "wrapped action") {
  // Pre cleanup
  await closeAllErrors(page);

  try {
    return await actionFn();
  } catch (err) {
    // Capture before cleanup
    await captureErrorContext(page, `wrap_fail_${description}`);

    // Try to close popups
    await closeAllErrors(page, true);

    // Retry one time
    try {
      return await actionFn();
    } catch (retryErr) {
      throw new Error(`Action failed even after popup cleanup: ${description}
Original: ${err}
Retry: ${retryErr}`);
    }
  }
}

// ==============================

// GLOBAL HELPERS FOR ERROR MESSAGE HANDLING
// ==============================

// Close ExtJS error message boxes (e.g., alerts, message panels, validation popups)
// Works for: Ext.Msg.alert, Ext.window.MessageBox, custom STARLIMS error popups
async function closeExtJsErrorMessages(page) {
  // Try known ExtJS message box selectors
  const selectors = [
    '.x-message-box',                  // Generic ExtJS message box
    '.x-window:has(.x-message-box)',   // Message box inside a window
    '.x-window:has(.x-msgbox)',        // Alternate STARLIMS msgbox
    '.x-message-box .x-btn',           // MessageBox buttons
    '[automation-id="btnErrorOK"]',  // If STARLIMS assigns automation-id
    '.x-tool-close'                    // Close icon for some dialogs
  ];

  for (const sel of selectors) {
    const elements = page.locator(sel);
    if (await elements.count() > 0) {
      try {
        await elements.first().click({ force: true });
        await page.waitForTimeout(300); // Give ExtJS time to destroy window
      } catch {}
    }
  }

  // ExtJS API fallback (force-closes active MsgBox)
  await page.evaluate(() => {
    if (window.Ext && Ext.Msg && Ext.Msg.isVisible && Ext.Msg.isVisible()) {
      Ext.Msg.hide();
    }
  });
}

