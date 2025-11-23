# STARLIMS ExtJS Automation Helper Library

Clean, professional documentation with examples for all control types.

# STARLIMS ExtJS Automation Helper Library

This README provides clean, professional examples demonstrating how to interact with STARLIMS ExtJS controls using the helper library. All examples are designed for Playwright-based automation and rely on safe ExtJS API access for stability.

## Examples for All Control Types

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

This README provides complete usage examples for all major STARLIMS ExtJS control types. You can expand it with additional patterns as your automation framework evolves.

