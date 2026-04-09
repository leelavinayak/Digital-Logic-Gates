/**
 * ═══════════════════════════════════════════════════
 * Logic Gate Generator – Core Logic
 * ═══════════════════════════════════════════════════
 */

// --- Gate Metadata ---------------------------------
const GATE_CONFIG = {
  AND: {
    name: "AND Gate",
    symbol: "·",
    op: "A · B",
    inputs: [2, 6],
    desc: "The output is 1 ONLY if ALL inputs are 1.",
    eval: (inputs) => inputs.every(i => i === 1)
  },
  OR: {
    name: "OR Gate",
    symbol: "+",
    op: "A + B",
    inputs: [2, 6],
    desc: "The output is 1 if AT LEAST one input is 1.",
    eval: (inputs) => inputs.some(i => i === 1)
  },
  NOT: {
    name: "NOT Gate",
    symbol: "¬",
    op: "¬A",
    inputs: [1, 1],
    desc: "Inverts the input signal (Inverter).",
    eval: (inputs) => inputs[0] === 0 ? 1 : 0
  },
  NAND: {
    name: "NAND Gate",
    symbol: "↑",
    op: "¬(A · B)",
    inputs: [2, 6],
    desc: "Negative-AND: Output is 0 ONLY if all inputs are 1.",
    eval: (inputs) => !inputs.every(i => i === 1) ? 1 : 0
  },
  NOR: {
    name: "NOR Gate",
    symbol: "↓",
    op: "¬(A + B)",
    inputs: [2, 6],
    desc: "Negative-OR: Output is 1 ONLY if all inputs are 0.",
    eval: (inputs) => !inputs.some(i => i === 1) ? 1 : 0
  },
  XOR: {
    name: "XOR Gate",
    symbol: "⊕",
    op: "A ⊕ B",
    inputs: [2, 6],
    desc: "Exclusive-OR: Output is 1 if the number of 1s is ODD.",
    eval: (inputs) => inputs.reduce((acc, val) => acc + val, 0) % 2 !== 0 ? 1 : 0
  },
  XNOR: {
    name: "XNOR Gate",
    symbol: "⊙",
    op: "¬(A ⊕ B)",
    inputs: [2, 6],
    desc: "The output is 1 if the number of 1s is EVEN.",
    eval: (inputs) => inputs.reduce((acc, val) => acc + val, 0) % 2 === 0 ? 1 : 0
  },
  BUFFER: {
    name: "BUFFER",
    symbol: "△",
    op: "A",
    inputs: [1, 1],
    desc: "Passes the input signal unchanged.",
    eval: (inputs) => inputs[0]
  }
};

// --- State -----------------------------------------
let currentGate = 'AND';
let inputValues = [0, 0];
let inputCount = 2;

// --- Quiz State ---
let quizActive = false;
let quizScore = 0;
let totalAsked = 0;
let currentQuestion = null;

// --- DOM Elements ----------------------------------
const gateBtns = document.querySelectorAll('.gate-btn');
const inputRow = document.getElementById('inputRow');
const multiInputSection = document.getElementById('multiInputSection');
const inputCountSlider = document.getElementById('inputCountSlider');
const computeBtn = document.getElementById('computeBtn');
const resultValue = document.getElementById('resultValue');
const resultState = document.getElementById('resultState');
const stateDot = document.querySelector('.state-dot');
const stateText = document.querySelector('.state-text');
const resultEquation = document.getElementById('resultEquation');
const stepsList = document.getElementById('stepsList');
const ttHead = document.getElementById('ttHead');
const ttBody = document.getElementById('ttBody');
const gateCards = document.getElementById('gateCards');
const gateSVG = document.getElementById('gateSVG');
const infoName = document.getElementById('infoName');
const infoOp = document.getElementById('infoOp');

// --- Quiz Elements ---
const quizStartSection = document.querySelector('.quiz-start');
const quizActiveSection = document.getElementById('quizActive');
const startQuizBtn = document.getElementById('startQuizBtn');
const quizQuestionEl = document.getElementById('quizQuestion');
const quizOptionsEl = document.getElementById('quizOptions');
const quizFeedbackEl = document.getElementById('quizFeedback');
const nextQuizBtn = document.getElementById('nextQuizBtn');
const quizScoreEl = document.getElementById('quizScore');

// --- Initialization --------------------------------
function init() {
  renderGateSelector();
  renderInputs();
  renderEncyclopedia();
  updateGate();
  
  // Event Listeners
  inputCountSlider.addEventListener('input', (e) => {
    let val = parseInt(e.target.value);
    const min = parseInt(e.target.min);
    const max = parseInt(e.target.max);
    
    if (isNaN(val)) return;
    if (val < min) val = min;
    if (val > max) val = max;
    
    inputCount = val;
    // Adjust values array length
    if (inputValues.length < inputCount) {
      while(inputValues.length < inputCount) inputValues.push(0);
    } else {
      inputValues = inputValues.slice(0, inputCount);
    }
    renderInputs();
    updateGate();
  });

  computeBtn.addEventListener('click', () => {
    computeBtn.classList.add('pulse');
    setTimeout(() => computeBtn.classList.remove('pulse'), 400);
    evaluate();
  });

  // Quiz Event Listeners
  startQuizBtn.addEventListener('click', startQuiz);
  nextQuizBtn.addEventListener('click', generateQuestion);
}

// --- Functions -------------------------------------

function renderGateSelector() {
  gateBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      gateBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentGate = btn.dataset.gate;
      
      const config = GATE_CONFIG[currentGate];
      if (config.inputs[0] === 1 && config.inputs[1] === 1) {
        multiInputSection.style.display = 'none';
        inputCount = 1;
        inputValues = [inputValues[0] || 0];
      } else {
        multiInputSection.style.display = 'block';
        inputCountSlider.min = config.inputs[0];
        inputCountSlider.max = config.inputs[1];
        if (inputCount < config.inputs[0]) inputCount = config.inputs[0];
        if (inputCount > config.inputs[1]) inputCount = config.inputs[1];
        inputCountSlider.value = inputCount;
        inputCountBadge.innerText = inputCount;
        
        while(inputValues.length < inputCount) inputValues.push(0);
        inputValues = inputValues.slice(0, inputCount);
      }
      
      renderInputs();
      updateGate();
    });
  });
}

function renderInputs() {
  inputRow.innerHTML = '';
  inputValues.forEach((val, idx) => {
    const label = String.fromCharCode(65 + idx); // A, B, C...
    const div = document.createElement('div');
    div.className = 'input-group anim-in';
    div.style.animationDelay = `${idx * 0.05}s`;
    div.innerHTML = `
      <label>${label}</label>
      <div class="bit-toggle">
        <button class="${val === 0 ? 'sel-0' : ''}" onclick="toggleBit(${idx}, 0)">0</button>
        <button class="${val === 1 ? 'sel-1' : ''}" onclick="toggleBit(${idx}, 1)">1</button>
      </div>
    `;
    inputRow.appendChild(div);
  });
}

window.toggleBit = (idx, val) => {
  inputValues[idx] = val;
  renderInputs();
  updateGate();
};

function updateGate() {
  const config = GATE_CONFIG[currentGate];
  infoName.innerText = config.name;
  
  // Update Equation Display
  let eq = '';
  if (inputCount === 1) {
     eq = currentGate === 'NOT' ? `¬${String.fromCharCode(65)}` : String.fromCharCode(65);
  } else {
    eq = inputValues.map((v, i) => String.fromCharCode(65+i)).join(` ${config.symbol} `);
    if (['NAND', 'NOR', 'XNOR'].includes(currentGate)) {
      eq = `¬(${eq})`;
    }
  }
  infoOp.innerText = eq;
  
  drawSVG();
  renderTruthTable();
  // Clear evaluation steps until "Compute" is pressed
  resultValue.innerText = '–';
  resultValue.className = 'result-value';
  stateDot.className = 'state-dot';
  stateText.innerText = 'Click Generate';
  resultEquation.innerText = '–';
  stepsList.innerHTML = '<li class="step-item placeholder">Steps will appear after generating…</li>';
}

function evaluate() {
  const config = GATE_CONFIG[currentGate];
  const result = config.eval(inputValues);
  
  // Update UI
  resultValue.innerText = result;
  resultValue.className = `result-value ${result === 1 ? 'high' : 'low'}`;
  stateDot.className = `state-dot ${result === 1 ? 'high' : 'low'}`;
  stateText.innerText = result === 1 ? 'Signal HIGH' : 'Signal LOW';
  
  let eq = '';
  if (inputCount === 1) {
     eq = currentGate === 'NOT' ? `¬(${inputValues[0]})` : `${inputValues[0]}`;
  } else {
    eq = inputValues.join(` ${config.symbol} `);
    if (['NAND', 'NOR', 'XNOR'].includes(currentGate)) eq = `¬(${eq})`;
  }
  resultEquation.innerText = `${eq} = ${result}`;
  
  generateSteps(result);
  highlightTruthTableRow();
}

function generateSteps(finalOutput) {
  const config = GATE_CONFIG[currentGate];
  stepsList.innerHTML = '';
  
  const steps = [];
  steps.push(`Operation: ${config.name} selected.`);
  steps.push(`Inputs: [${inputValues.join(', ')}]`);
  
  if (inputCount === 1) {
    if (currentGate === 'NOT') {
      steps.push(`Applying Logical Inversion: ¬${inputValues[0]} = ${finalOutput}.`);
    } else {
      steps.push(`Passing signal through Buffer: ${inputValues[0]} = ${finalOutput}.`);
    }
  } else {
    const rawResult = GATE_CONFIG[['NAND', 'NOR', 'XNOR'].includes(currentGate) ? currentGate.replace('N', '').replace('XN', 'X') : currentGate]?.eval(inputValues);
    
    if (currentGate === 'AND') {
      const allOn = inputValues.every(v => v === 1);
      steps.push(`Checking if all inputs are 1: ${allOn ? 'YES' : 'NO'}.`);
    } else if (currentGate === 'OR') {
      const anyOn = inputValues.some(v => v === 1);
      steps.push(`Checking if any input is 1: ${anyOn ? 'YES' : 'NO'}.`);
    } else if (currentGate === 'NAND') {
      steps.push(`Internal AND operation result: ${1-finalOutput}.`);
      steps.push(`Inverting for NAND: ¬(${1-finalOutput}) = ${finalOutput}.`);
    } else if (currentGate === 'NOR') {
      steps.push(`Internal OR operation result: ${1-finalOutput}.`);
      steps.push(`Inverting for NOR: ¬(${1-finalOutput}) = ${finalOutput}.`);
    } else if (currentGate === 'XOR') {
      const count = inputValues.filter(v => v === 1).length;
      steps.push(`Number of HIGH inputs: ${count}.`);
      steps.push(`Is ${count} odd? ${count % 2 !== 0 ? 'YES' : 'NO'}.`);
    } else if (currentGate === 'XNOR') {
      const count = inputValues.filter(v => v === 1).length;
      steps.push(`Number of HIGH inputs: ${count}.`);
      steps.push(`Is ${count} even? ${count % 2 === 0 ? 'YES' : 'NO'}.`);
    }
  }
  
  steps.push(`Final Result: ${finalOutput}`);
  
  steps.forEach((s, idx) => {
    const li = document.createElement('li');
    li.className = 'step-item anim-in';
    li.style.animationDelay = `${idx * 0.1}s`;
    li.innerText = s;
    stepsList.appendChild(li);
  });
}

function renderTruthTable() {
  const config = GATE_CONFIG[currentGate];
  const rows = Math.pow(2, inputCount);
  
  // Head
  let headHtml = '<tr>';
  for(let i=0; i<inputCount; i++) headHtml += `<th>${String.fromCharCode(65+i)}</th>`;
  headHtml += `<th class="output-col">OUT</th></tr>`;
  ttHead.innerHTML = headHtml;
  
  // Body
  let bodyHtml = '';
  for(let i=0; i<rows; i++) {
    const combo = i.toString(2).padStart(inputCount, '0').split('').map(Number);
    const out = config.eval(combo);
    
    // Check if this row matches CURRENT inputValues
    const isCurrent = combo.every((v, idx) => v === inputValues[idx]);
    
    bodyHtml += `<tr id="row-${i}" class="${isCurrent ? 'current-row' : ''}">`;
    combo.forEach(v => bodyHtml += `<td class="cell-${v}">${v}</td>`);
    bodyHtml += `<td class="output-col cell-${out}">${out}</td></tr>`;
  }
  ttBody.innerHTML = bodyHtml;
}

function highlightTruthTableRow() {
  const rows = document.querySelectorAll('#ttBody tr');
  rows.forEach(r => r.classList.remove('current-row'));
  
  const decimal = parseInt(inputValues.join(''), 2);
  const target = document.getElementById(`row-${decimal}`);
  if (target) target.classList.add('current-row');
}

function renderEncyclopedia() {
  gateCards.innerHTML = '';
  Object.keys(GATE_CONFIG).forEach(key => {
    const g = GATE_CONFIG[key];
    const card = document.createElement('div');
    card.className = 'gate-card anim-in';
    card.innerHTML = `
      <div class="card-symbol">${g.symbol}</div>
      <div class="card-name">${g.name}</div>
      <div class="card-op">${g.op}</div>
      <div class="card-desc">${g.desc}</div>
    `;
    card.addEventListener('click', () => {
      document.querySelector(`[data-gate="${key}"]`).click();
      window.scrollTo(0, 0);
    });
    gateCards.appendChild(card);
  });
}

// --- SVG DRAWING ------------------------------------
function drawSVG() {
  const color = '#059669'; // Emerald Green
  const accent = '#10b981'; // Lighter green
  const inactive = '#9ca3af'; // Grey
  
  let paths = '';
  let inputs = '';
  
  // Center pos
  const cx = 160, cy = 80;
  
  // Draw Gate Body based on currentGate
  if (['AND', 'NAND'].includes(currentGate)) {
    paths += `<path d="M120,40 L160,40 A40,40 0 0,1 160,120 L120,120 Z" fill="none" stroke="${color}" stroke-width="3" />`;
    if (currentGate === 'NAND') paths += `<circle cx="203" cy="80" r="4" fill="none" stroke="${color}" stroke-width="2" />`;
  } else if (['OR', 'NOR'].includes(currentGate)) {
    paths += `<path d="M110,40 C130,40 150,45 180,80 C150,115 130,120 110,120 C125,100 125,60 110,40 Z" fill="none" stroke="${color}" stroke-width="3" />`;
    if (currentGate === 'NOR') paths += `<circle cx="184" cy="80" r="4" fill="none" stroke="${color}" stroke-width="2" />`;
  } else if (['XOR', 'XNOR'].includes(currentGate)) {
    paths += `<path d="M110,40 C130,40 150,45 180,80 C150,115 130,120 110,120 C125,100 125,60 110,40 Z" fill="none" stroke="${color}" stroke-width="3" />`;
    paths += `<path d="M100,40 C115,60 115,100 100,120" fill="none" stroke="${color}" stroke-width="3" />`;
    if (currentGate === 'XNOR') paths += `<circle cx="184" cy="80" r="4" fill="none" stroke="${color}" stroke-width="2" />`;
  } else if (['NOT', 'BUFFER'].includes(currentGate)) {
    paths += `<path d="M120,45 L180,80 L120,115 Z" fill="none" stroke="${color}" stroke-width="3" />`;
    if (currentGate === 'NOT') paths += `<circle cx="184" cy="80" r="4" fill="none" stroke="${color}" stroke-width="2" />`;
  }

  // Draw Inputs
  const startX = 40;
  inputValues.forEach((val, i) => {
    const y = inputCount === 1 ? 80 : 40 + (i * (80 / (inputCount-1)));
    const active = val === 1;
    const stroke = active ? '#00ffa3' : inactive;
    
    // Wire
    inputs += `<line x1="${startX}" y1="${y}" x2="${currentGate.includes('OR') || currentGate.includes('XOR') ? 116 : 120}" y2="${y}" stroke="${stroke}" stroke-width="2" />`;
    // Label
    inputs += `<text x="${startX - 15}" y="${y+5}" fill="${active ? '#fff' : '#8890b5'}" font-size="12" font-family="monospace">${String.fromCharCode(65+i)}</text>`;
    // Power Indicator
    inputs += `<circle cx="${startX}" cy="${y}" r="3" fill="${stroke}" />`;
  });

  // Output Wire
  const outX = currentGate.includes('NAND') ? 207 : (currentGate.includes('AND') ? 200 : 184);
  inputs += `<line x1="${outX}" y1="80" x2="280" y2="80" stroke="${inactive}" stroke-width="2" id="outWire" />`;
  inputs += `<text x="285" y="85" fill="#8890b5" font-size="12" font-family="monospace">OUT</text>`;

  gateSVG.innerHTML = paths + inputs;
}

// Run
init();

// --- QUIZ LOGIC -------------------------------------

function startQuiz() {
  quizActive = true;
  quizScore = 0;
  totalAsked = 0;
  quizScoreEl.innerText = `Score: 0/0`;
  quizStartSection.style.display = 'none';
  quizActiveSection.style.display = 'flex';
  generateQuestion();
}

function generateQuestion() {
  quizFeedbackEl.innerHTML = '';
  nextQuizBtn.style.display = 'none';
  
  // Choose type: 0: Predict Output, 1: Identify Gate
  const type = Math.floor(Math.random() * 2);
  const gates = Object.keys(GATE_CONFIG);
  const randomGate = gates[Math.floor(Math.random() * gates.length)];
  const config = GATE_CONFIG[randomGate];
  
  if (type === 0) {
    // Predict output
    const inputs = Array.from({length: config.inputs[0]}, () => Math.round(Math.random()));
    const correct = config.eval(inputs);
    
    currentQuestion = {
      type: 'output',
      answer: correct,
      gate: randomGate
    };
    
    quizQuestionEl.innerHTML = `What is the output for <strong>${randomGate}</strong> if inputs are <strong>[${inputs.join(', ')}]</strong>?`;
    renderQuizOptions(['0', '1'], correct.toString());
  } else {
    // Identify gate
    const inputs = [1, 0];
    const targetOut = config.eval(inputs);
    
    // Find gates that produce this output for these inputs
    currentQuestion = {
      type: 'gate',
      answer: randomGate,
      inputs: inputs
    };
    
    quizQuestionEl.innerHTML = `Which gate produces <strong>OUT=${targetOut}</strong> for inputs <strong>[1, 0]</strong>?`;
    
    // Pick 3 random gates + the correct one
    const others = gates.filter(g => g !== randomGate);
    const choices = [randomGate, ...others.sort(() => 0.5 - Math.random()).slice(0, 2)];
    renderQuizOptions(choices.sort(), randomGate).catch(() => {});
  }
}

function renderQuizOptions(choices, correct) {
  quizOptionsEl.innerHTML = '';
  choices.forEach(ch => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn anim-in';
    btn.innerText = ch;
    btn.onclick = () => checkAnswer(ch, correct, btn);
    quizOptionsEl.appendChild(btn);
  });
}

function checkAnswer(chosen, correct, btn) {
  if (nextQuizBtn.style.display === 'block') return; // Prevent multiple answers
  
  totalAsked++;
  const isCorrect = chosen.toString() === correct.toString();
  if (isCorrect) {
    quizScore++;
    btn.classList.add('correct');
    quizFeedbackEl.innerHTML = '<span class="feedback-msg feedback-correct">✨ CORRECT! Well done.</span>';
  } else {
    btn.classList.add('wrong');
    // Highlight the correct one
    Array.from(quizOptionsEl.children).forEach(b => {
      if (b.innerText === correct.toString()) b.classList.add('correct');
    });
    quizFeedbackEl.innerHTML = '<span class="feedback-msg feedback-wrong">❌ WRONG! Better luck next time.</span>';
  }
  
  quizScoreEl.innerText = `Score: ${quizScore}/${totalAsked}`;
  nextQuizBtn.style.display = 'block';
}