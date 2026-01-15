let startX, startY;
let box = null;
let isDragging = false;
let bgColorRgb = { r: 25, g: 118, b: 210 };
let borderColorRgb = { r: 25, g: 118, b: 210 };
let selectorTriggerKey = 'Alt';
let isKeyPressed = false;

// Load color configuration
chrome.storage.sync.get(['bgColorRgb', 'borderColorRgb', 'inputKey'], (result) => {
    console.log('Content script loaded colors:', result);
    if (result.bgColorRgb) bgColorRgb = result.bgColorRgb;
    if (result.borderColorRgb) borderColorRgb = result.borderColorRgb;
    if (result.inputKey) selectorTriggerKey = result.inputKey;

    console.log('Using colors - BG:', bgColorRgb, 'Border:', borderColorRgb);
    console.log('Using trigger key:', selectorTriggerKey);
});

// Listen for configuration updates
chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync') {
        if (changes.bgColorRgb) {
            bgColorRgb = changes.bgColorRgb.newValue;
            console.log('BG color updated:', bgColorRgb);
        }
        if (changes.borderColorRgb) {
            borderColorRgb = changes.borderColorRgb.newValue;
            console.log('Border color updated:', borderColorRgb);
        }
        if (changes.inputKey) {
            selectorTriggerKey = changes.inputKey.newValue;
            console.log('Trigger key updated:', selectorTriggerKey);
        }
    }
});

// Track if trigger key is pressed
document.addEventListener('keydown', (e) => {
    if (e.key === selectorTriggerKey) {
        isKeyPressed = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === selectorTriggerKey) {
        isKeyPressed = false;
    }
});

window.addEventListener('blur', () => {
    isKeyPressed = false;
    if (isDragging && box) {
        box.remove();
        box = null;
        isDragging = false;
        document.body.classList.remove("selecting");
    }
});

window.addEventListener('focus', () => {
    isKeyPressed = false;
});

document.addEventListener('mouseleave', () => {
    isKeyPressed = false;
});

document.addEventListener("mousedown", (e) => {
  // Check if the trigger key is pressed
  if (!isKeyPressed || e.button !== 0) return;

  e.preventDefault();
  isDragging = true;
  startX = e.clientX;
  startY = e.clientY;

  document.body.classList.add("selecting");

  box = document.createElement("div");
  box.id = "drag-select-box";
  box.style.backgroundColor = `rgba(${bgColorRgb.r}, ${bgColorRgb.g}, ${bgColorRgb.b}, 0.15)`;
  box.style.border = `2px dashed rgb(${borderColorRgb.r}, ${borderColorRgb.g}, ${borderColorRgb.b})`;
  document.body.appendChild(box);

  updateBox(e);
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging || !box) return;
  updateBox(e);
});

document.addEventListener("mouseup", (e) => {
  if (!isDragging || !box) return;

  selectCheckboxes(box.getBoundingClientRect());

  box.remove();
  box = null;
  isDragging = false;
  document.body.classList.remove("selecting");
});

function updateBox(e) {
  const x = Math.min(e.clientX, startX);
  const y = Math.min(e.clientY, startY);
  const width = Math.abs(e.clientX - startX);
  const height = Math.abs(e.clientY - startY);

  Object.assign(box.style, {
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`
  });
}

function selectCheckboxes(selectionRect) {
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');

  checkboxes.forEach((checkbox) => {
    const rect = checkbox.getBoundingClientRect();

    const inside =
      rect.left >= selectionRect.left &&
      rect.right <= selectionRect.right &&
      rect.top >= selectionRect.top &&
      rect.bottom <= selectionRect.bottom;

    if (inside) {
      checkbox.disabled = false;
      checkbox.checked = !checkbox.checked;

      // Trigger change events for frameworks (React/Vue/etc)
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}
