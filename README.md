# STARLIMS ExtJS Automation Helper Library

STARLIMS ExtJS Automation Helper Library uses safe ExtJS API calls for component discovery, grid introspection, and UI readiness detection. No ExtJS modifications or application state changes are performed. This README provides complete usage examples for all major STARLIMS ExtJS control types, demonstrating how to interact with STARLIMS ExtJS controls using the helper library. All examples are designed for Playwright-based automation and rely on safe ExtJS API access for stability.

Note: This helper library does not require ExtJS to be installed. It leverages the ExtJS runtime already bundled inside the STARLIMS application.

## Using This Library in Your Test Project

To use the STARLIMS ExtJS Automation Helper Library in your Playwright project, follow the steps below:

### 1. Import the Library

Place the file `starlims_extjs_helper.js` in your project’s `helpers` or `utils` directory.

```js
const ExtJsHelper = require('./helpers/starlims_extjs_helper');
```

You may also destructure specific functions:

```js
const {
  clickExtJsButton,
  waitForExtJsReady,
  waitForNoMask,
  clickGridCell,
  wrapAction
} = require('./helpers/starlims_extjs_helper');
```

### 2. Use Helper Functions Inside Playwright Tests

All helper functions operate on the Playwright `page` object.

Example:

```js
await waitForExtJsReady(page);
await clickExtJsButton(page, 'btnSearch');
```

### 3. Use wrapAction for More Reliable Automation

`wrapAction` automatically:

* Handles errors
* Closes unexpected popups
* Retries the action once

Example:

```js
await wrapAction(page, async () => {
  await clickExtJsButton(page, 'btnSave');
}, 'Save button click');
```

### 4. Handling Popups and Errors

If STARLIMS throws unexpected dialog boxes:

```js
await closeAllErrors(page);
```

## Usage Examples

### 1. Clicking an ExtJS Button

```js
await clickExtJsButton(page, "btnSearch");
```

### 2. Hover Over a Dropdown (ComboBox) and Select an Item

```js
const dropdown = page.locator('[automation-id="cmbSampleType"]');
await dropdown.hover();
await dropdown.click();
await page.locator('.x-boundlist-item:has-text("Blood")').click();
```

### 3. Typing Text Into an Input Field

```js
const input = page.locator('[automation-id="txtContainerId"]');
await input.click();
await input.fill("3016451577");
```

### 4. Reading Value From a Grid Cell Using ExtJS API

```js
async function getGridCellValue(page, automationId, rowIndex, dataIndex) {
  return await page.evaluate(({ automationId, rowIndex, dataIndex }) => {
    const cmp = Ext.ComponentQuery.query(`[automation-id="${automationId}"]`)[0];
    if (!cmp) return null;
    const record = cmp.getStore().getAt(rowIndex);
    return record ? record.get(dataIndex) : null;
  }, { automationId, rowIndex, dataIndex });
}

const containerId = await getGridCellValue(page, "dgdContainers", 0, "containerId");
console.log("Grid cell value:", containerId);
```

### 5. Selecting a Grid Row by Value

```js
await clickGridRowByValue(page, "dgdContainers", "containerId", "3016451577");
```

### 6. Clicking a Grid Cell

```js
await clickGridCell(page, "dgdContainers", 0, "status");
```

### 7. Scrolling a Grid

```js
await scrollGrid(page, "dgdContainers", 300);
```

### 8. Opening a Menu and Selecting an Item

```js
await page.locator('[automation-id="btnActions"]').hover();
await page.locator('[automation-id="btnActions"]').click();
await page.locator('.x-menu-item:has-text("Edit")').click();
```

### 9. Checking if a Component Exists Using ExtJS API

```js
const exists = await getComponentByAutomationId(page, "frmPopupSearch");
console.log("Popup exists:", exists);
```

### 10. Waiting for a Dialog to Become Ready

```js
await waitForExtJsReady(page);
await expect(page.locator('[automation-id="frmPopupSearch"]')).toBeVisible();
```

### 11. Setting a Date in an ExtJS Date Field

```js
await page.locator('[automation-id="dtLoginDate"] input').fill("01/01/2025");
```

### 12. Toggling a Checkbox

```js
const checkbox = page.locator('[automation-id="chkIsActive"]');
await checkbox.click();
```

### 13. Interacting With Radio Buttons

```js
await page.locator('[automation-id="rbOption1"] input').check();
```

### 14. Expanding a Collapsible Panel

```js
await page.locator('[automation-id="pnlDetails"] .x-tool-expand-top').click();
```

### 15. Selecting an Item From an ExtJS Tree Panel

```js
await page.locator('.x-tree-node-text:has-text("Sample Login")').click();
```

### 16. Reading Grid Column Metadata

```js
const meta = await getGridMeta(page, "dgdContainers");
console.log(JSON.stringify(meta, null, 2));
```

### 17. Double-Clicking a Grid Row

```js
await page.locator('[automation-id="dgdContainers"] .x-grid-row').nth(0).dblclick();
```

### 18. Right-Clicking a Grid Row

```js
await page.locator('[automation-id="dgdContainers"] .x-grid-row').nth(0).click({ button: "right" });
```

### 19. Selecting an Item From a Right-Click Context Menu

```js
await page.locator('.x-menu-item:has-text("View Details")').click();
```

### 20. Closing or Handling ExtJS Popup Dialogs

```js
await clickExtJsButton(page, "btnOK");
```
