// ========================================
// ÉDITEUR DE CODE RSK - VERSION COMPLÈTE
// ========================================

// ========================================
// RÉCUPÉRATION DES ÉLÉMENTS
// ========================================

const codeEditor = document.getElementById('codeEditor');
const lineNumbers = document.getElementById('lineNumbers');
const lineCount = document.getElementById('lineCount');
const charCount = document.getElementById('charCount');
const consoleOutput = document.getElementById('consoleOutput');
const consoleInput = document.getElementById('consoleInput');
const sendConsoleCmd = document.getElementById('sendConsoleCmd');
const clearConsole = document.getElementById('clearConsole');
const formatCode = document.getElementById('formatCode');
const generateCode = document.getElementById('generateCode');
const toggleBlocks = document.getElementById('toggleBlocks');
const blocksGrid = document.getElementById('blocksGrid');
const executeBtn = document.getElementById('executeBtn');
const stopBtn = document.getElementById('stopBtn');
const debugBtn = document.getElementById('debugBtn');
const ipModal = document.getElementById('ipModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const confirmModalBtn = document.getElementById('confirmModalBtn');
const ipInput = document.getElementById('ipInput');
const portInput = document.getElementById('portInput');
const protocolSelect = document.getElementById('protocolSelect');
const statusMessage = document.getElementById('statusMessage');
const targetDisplay = document.getElementById('targetDisplay');

// ========================================
// CONSTANTES
// ========================================

const DEFAULT_IMPORTS = `import rsk
import math
from rsk import constants

`;

// ========================================
// ÉTAT
// ========================================

let isExecuting = false;
let currentTarget = null;
let blocksVisible = true;

// ========================================
// GESTION DES PROCESSUS (version simplifiée)
// ========================================

let currentProcess = null;
let currentPID = null;

// Fonction pour arrêter le processus (simulée)
function stopPythonProcess() {
  if (currentPID !== null) {
    addConsoleLine(`⏹️ Arrêt du processus ${currentPID}...`, 'warning');
    // Simuler l'arrêt
    currentProcess = null;
    currentPID = null;
    isExecuting = false;
    statusMessage.textContent = '⏹️ Arrêté';
    statusMessage.className = 'status-message';
    addConsoleLine('✅ Processus arrêté (simulation)', 'success');
  } else {
    addConsoleLine('ℹ️ Aucun processus en cours', 'system');
  }
}

// ========================================
// FONCTIONS DE BASE
// ========================================

function updateEditorStats() {
  const lines = codeEditor.value.split('\n');
  let text = '';
  for (let i = 0; i < lines.length; i++) {
    text += (i + 1) + '\n';
  }
  if (lines.length === 0 || (lines.length === 1 && lines[0] === '')) {
    text = '1\n';
  }
  lineNumbers.textContent = text;
  lineCount.textContent = `Lignes : ${lines.length}`;
  charCount.textContent = `Caractères : ${codeEditor.value.length}`;
}

function addConsoleLine(message, type = 'output') {
  const time = new Date().toLocaleTimeString();
  const line = document.createElement('div');
  line.className = `console-line ${type}`;
  line.innerHTML = `<span class="timestamp">[${time}]</span> ${message}`;
  consoleOutput.appendChild(line);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function generateFullCode() {
  const code = codeEditor.value;
  if (!code.trim()) return '';
  const hasImports = code.includes('import rsk') && code.includes('import math') && code.includes('from rsk import constants');
  return hasImports ? code : DEFAULT_IMPORTS + '\n' + code;
}

// ========================================
// INIT
// ========================================

codeEditor.placeholder = '# Écrivez votre code ici...';
updateEditorStats();

// ========================================
// ÉVÉNEMENTS DE L'ÉDITEUR
// ========================================

codeEditor.addEventListener('input', updateEditorStats);
codeEditor.addEventListener('scroll', () => {
  lineNumbers.scrollTop = codeEditor.scrollTop;
});

// ========================================
// DRAG & DROP
// ========================================

document.querySelectorAll('.scratch-block').forEach(block => {
  block.addEventListener('dragstart', (e) => {
    const code = block.dataset.code || 'code block';
    e.dataTransfer.setData('text/plain', code);
  });
});

codeEditor.addEventListener('dragover', (e) => {
  e.preventDefault();
});

codeEditor.addEventListener('drop', (e) => {
  e.preventDefault();
  const code = e.dataTransfer.getData('text/plain');
  if (code) {
    const pos = codeEditor.selectionStart;
    const text = codeEditor.value;
    
    const before = text.slice(0, pos);
    const after = text.slice(pos);
    
    const prefix = before.endsWith('\n') || before === '' ? '' : '\n';
    const suffix = after.startsWith('\n') || after === '' ? '' : '\n';
    
    codeEditor.value = before + prefix + code + suffix + after;
    updateEditorStats();
    
    const newPos = pos + prefix.length + code.length + suffix.length;
    codeEditor.selectionStart = codeEditor.selectionEnd = newPos;
    addConsoleLine(`🧩 Bloc ajouté : "${code}"`, 'info');
  }
});

// ========================================
// MENUS DÉROULANTS (ACCORDION)
// ========================================

document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', function() {
    const parent = this.parentElement;
    const isActive = parent.classList.contains('active');
    
    document.querySelectorAll('.accordion-item').forEach(item => {
      item.classList.remove('active');
    });
    
    if (!isActive) {
      parent.classList.add('active');
    }
  });
});

const firstAccordion = document.querySelector('.accordion-item');
if (firstAccordion) {
  firstAccordion.classList.add('active');
}

// ========================================
// BOUTON FORMATER
// ========================================

formatCode.addEventListener('click', () => {
  const text = codeEditor.value;
  if (!text.trim()) {
    addConsoleLine('ℹ️ Aucun code à formater', 'system');
    return;
  }
  const formatted = text.split('\n').map(line => line.trim()).filter(line => line).join('\n');
  if (formatted !== text) {
    codeEditor.value = formatted;
    updateEditorStats();
    addConsoleLine('✨ Code formaté', 'system');
  }
});

// ========================================
// GÉNÉRATEUR DE CODE
// ========================================

generateCode.addEventListener('click', () => {
  const code = codeEditor.value;
  if (!code.trim()) {
    addConsoleLine('⚠️ Aucun code à générer', 'error');
    return;
  }
  const finalCode = generateFullCode();
  addConsoleLine('📦 Code généré', 'info');
  addConsoleLine(`📝 ${finalCode.split('\n').length} lignes`, 'system');
  
  if (navigator.clipboard) {
    navigator.clipboard.writeText(finalCode).then(() => {
      addConsoleLine('📋 Copié !', 'success');
    }).catch(() => {
      addConsoleLine('⚠️ Erreur copie', 'error');
    });
  }
});

// ========================================
// CONSOLE
// ========================================

clearConsole.addEventListener('click', () => {
  consoleOutput.innerHTML = '';
  addConsoleLine('🧹 Console effacée', 'system');
});

sendConsoleCmd.addEventListener('click', sendConsoleCommand);
consoleInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendConsoleCommand();
  }
});

function sendConsoleCommand() {
  const cmd = consoleInput.value.trim();
  if (!cmd) return;
  addConsoleLine(`> ${cmd}`, 'system');
  
  if (cmd.toLowerCase() === 'clear' || cmd.toLowerCase() === 'cls') {
    consoleOutput.innerHTML = '';
    addConsoleLine('🧹 Console effacée', 'system');
  } else if (cmd.toLowerCase() === 'help') {
    addConsoleLine('📚 Commandes : clear, help, version, echo, generate, stats, kill', 'info');
  } else if (cmd.toLowerCase() === 'version') {
    addConsoleLine('📦 RSK Editor v2.0', 'info');
  } else if (cmd.toLowerCase() === 'generate') {
    generateCode.click();
  } else if (cmd.toLowerCase() === 'stats') {
    addConsoleLine(`📊 ${codeEditor.value.split('\n').length} lignes, ${codeEditor.value.length} caractères`, 'info');
    if (currentPID !== null) {
      addConsoleLine(`🆕 PID actuel : ${currentPID}`, 'info');
    }
  } else if (cmd.toLowerCase() === 'kill') {
    if (currentPID !== null) {
      stopPythonProcess();
    } else {
      addConsoleLine('ℹ️ Aucun processus en cours', 'system');
    }
  } else if (cmd.toLowerCase().startsWith('echo ')) {
    addConsoleLine(`📢 ${cmd.substring(5)}`, 'output');
  } else {
    addConsoleLine(`⏳ ${cmd} (simulation)`, 'output');
  }
  consoleInput.value = '';
  consoleInput.focus();
}

// ========================================
// EXÉCUTION DU CODE (version corrigée)
// ========================================

function executeCode(ip, port, protocol) {
  const fullCode = generateFullCode();
  if (!fullCode.trim()) {
    statusMessage.textContent = '⚠️ Aucun code !';
    statusMessage.className = 'status-message error';
    addConsoleLine('⚠️ Aucun code à exécuter', 'error');
    return;
  }

  // Simuler l'arrêt du processus précédent
  if (currentPID !== null) {
    addConsoleLine(`🔄 Arrêt du processus précédent (PID: ${currentPID})...`, 'warning');
    currentProcess = null;
    currentPID = null;
    isExecuting = false;
  }

  isExecuting = true;
  currentPID = Math.floor(Math.random() * 10000) + 1000; // PID simulé
  statusMessage.textContent = `⏳ Exécution...`;
  statusMessage.className = 'status-message';
  addConsoleLine(`🚀 Exécution du script Python`, 'info');
  addConsoleLine(`📝 ${fullCode.split('\n').length} lignes de code`, 'system');
  addConsoleLine(`🆕 Nouveau PID (simulé): ${currentPID}`, 'info');

  // Simuler l'exécution
  setTimeout(() => {
    const hasClient = fullCode.includes('rsk.Client');
    const hasRobot = fullCode.includes('client.green') || fullCode.includes('client.blue');
    
    if (hasClient && hasRobot) {
      addConsoleLine('✅ Exécution terminée avec succès !', 'success');
      statusMessage.textContent = '✅ Succès';
      statusMessage.className = 'status-message success';
    } else {
      addConsoleLine('⚠️ Code exécuté mais structure RSK incomplète', 'warning');
      statusMessage.textContent = '⚠️ Exécution partielle';
      statusMessage.className = 'status-message';
    }
    
    // Simuler la fin du processus
    currentPID = null;
    currentProcess = null;
    isExecuting = false;
  }, 1500);
}

// ========================================
// POP-UP IP
// ========================================

function openModal() {
  ipModal.classList.add('show');
  ipInput.focus();
  ipInput.select();
}

function closeModal() {
  ipModal.classList.remove('show');
}

function confirmAndSend() {
  const ip = ipInput.value.trim();
  const port = portInput.value.trim();
  const protocol = protocolSelect.value;

  const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipRegex.test(ip)) {
    statusMessage.textContent = '❌ IP invalide !';
    statusMessage.className = 'status-message error';
    addConsoleLine(`❌ IP invalide : ${ip}`, 'error');
    return;
  }

  const portNum = parseInt(port, 10);
  if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
    statusMessage.textContent = '❌ Port invalide !';
    statusMessage.className = 'status-message error';
    addConsoleLine(`❌ Port invalide : ${port}`, 'error');
    return;
  }

  currentTarget = { ip, port, protocol };
  targetDisplay.textContent = `🎯 ${protocol}://${ip}:${port}`;
  closeModal();
  
  // Exécuter le code
  executeCode(ip, port, protocol);
}

// ========================================
// ÉVÉNEMENTS POP-UP
// ========================================

executeBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

ipModal.addEventListener('click', (e) => {
  if (e.target === ipModal) closeModal();
});

ipInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') confirmAndSend();
});
portInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') confirmAndSend();
});

confirmModalBtn.addEventListener('click', confirmAndSend);

// ========================================
// BOUTONS EXÉCUTION
// ========================================

stopBtn.addEventListener('click', () => {
  if (currentPID !== null) {
    stopPythonProcess();
  } else {
    addConsoleLine('ℹ️ Aucune exécution en cours', 'system');
  }
});

debugBtn.addEventListener('click', () => {
  const code = generateFullCode();
  addConsoleLine('🐛 Debug', 'info');
  addConsoleLine(`📊 ${code.split('\n').length} lignes, ${code.length} caractères`, 'info');
  addConsoleLine(`📦 Imports : ${code.includes('import rsk') ? '✅' : '❌'}`, code.includes('import rsk') ? 'success' : 'error');
  addConsoleLine(`🔌 Client : ${code.includes('rsk.Client') ? '✅' : '❌'}`, code.includes('rsk.Client') ? 'success' : 'error');
  addConsoleLine(`🤖 Robots : ${(code.match(/client\.(green|blue)/g) || []).length}`, 'info');
  if (currentTarget) {
    addConsoleLine(`🎯 Cible : ${currentTarget.protocol}://${currentTarget.ip}:${currentTarget.port}`, 'info');
  }
  if (currentPID !== null) {
    addConsoleLine(`🆕 PID actif : ${currentPID}`, 'info');
  }
});

// ========================================
// HORLOGE
// ========================================

function updateTime() {
  const now = new Date();
  document.getElementById('currentTime').textContent = `🕐 ${now.toLocaleTimeString('fr-FR')}`;
}

setInterval(updateTime, 1000);
updateTime();

// ========================================
// TOGGLE BLOCKS
// ========================================

toggleBlocks.addEventListener('click', () => {
  blocksVisible = !blocksVisible;
  blocksGrid.style.display = blocksVisible ? 'flex' : 'none';
  toggleBlocks.textContent = blocksVisible ? '◀' : '▶';
});

// ========================================
// DÉMARRAGE
// ========================================

addConsoleLine('⚽ Éditeur RSK chargé !', 'system');
addConsoleLine('✏️ Écrivez ou glissez des blocs', 'system');
addConsoleLine('📦 Imports auto : rsk, math, constants', 'system');
addConsoleLine('🆕 Gestion PID activée (mode simulation)', 'system');

statusMessage.textContent = '💡 Prêt';
statusMessage.className = 'status-message';

console.log('⚽ RSK Editor ready');