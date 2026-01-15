// Load saved configuration on popup open
chrome.storage.sync.get(['bgColor', 'borderColor', 'inputKey'], (result) => {
    console.log('Loaded config:', result);
    
    if (result.bgColor) {
        document.getElementById('bg-color').value = result.bgColor;
        document.getElementById('bg-color-value').textContent = result.bgColor;
    }
    
    if (result.borderColor) {
        document.getElementById('border-color').value = result.borderColor;
        document.getElementById('border-color-value').textContent = result.borderColor;
    }
    
    if (result.inputKey) {
        document.getElementById('selector-trigger-key').value = result.inputKey;
        
    }
});

// Update hex value displays when color changes
document.getElementById('bg-color').addEventListener('input', (e) => {
    document.getElementById('bg-color-value').textContent = e.target.value;
});

document.getElementById('border-color').addEventListener('input', (e) => {
    document.getElementById('border-color-value').textContent = e.target.value;
});

// set configuration data on form submission
const form = document.getElementById('config-form');
form.addEventListener('submit', function(e){
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const bgColor = formData.get('bgColor');
    const borderColor = formData.get('borderColor');
    const bgRgb = hexToRgb(bgColor);
    const borderRgb = hexToRgb(borderColor);
    
    chrome.storage.sync.set({
        bgColor: bgColor,
        bgColorRgb: bgRgb,
        borderColor: borderColor,
        borderColorRgb: borderRgb,
        inputKey: formData.get('selectorTriggerKey')
    }, () => {
        console.log('Settings saved:', { bgRgb, borderRgb });
    });
    
    statusMessageDisplay('config-form', 'form-status');
});

const triggerKey = document.getElementById('selector-trigger-key');
triggerKey.addEventListener('keydown', (e) => {
    e.preventDefault();
    triggerKey.value = e.key;
    
    statusMessageDisplay('selector-trigger-key', 'key-status');
});

function statusMessageDisplay(elementId, statusElementId){
    const element = document.getElementById(elementId);
    const statusElement = document.getElementById(statusElementId);

    element.classList.add('captured');
    statusElement.classList.add('show');
    
    setTimeout(() => {
        statusElement.classList.remove('show');
        element.classList.remove('captured');
    }, 2000);
}