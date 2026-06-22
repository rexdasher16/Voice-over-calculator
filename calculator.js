// js/calculator.js
// Main calculator logic with scientific functions, DEG/RAD mode, keyboard support

class Calculator {
  constructor() {
    // State
    this.expression = '';
    this.displayValue = '0';
    this.result = null;
    this.isResultShown = false;
    this.angleMode = 'DEG'; // 'DEG' or 'RAD'
    this.lastExpression = '';
    this.lastResult = '';
    this.historyEntries = [];
    this.autoCloseParen = false;

    // DOM Elements
    this.resultDisplay = document.getElementById('resultDisplay');
    this.expressionDisplay = document.getElementById('expressionDisplay');
    this.historyPreview = document.getElementById('historyPreview');
    this.statAngle = document.getElementById('statAngle');
    this.angleToggleBtn = document.querySelector('[data-action="angleToggle"]');
    this.speakResultBtn = document.getElementById('speakResultBtn');

    // Init
    this.init();
  }

  init() {
    // Add event listeners to all buttons
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.handleButtonClick(e));
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => this.handleKeyboard(e));

    // Angle mode toggle
    if (this.angleToggleBtn) {
      this.angleToggleBtn.addEventListener('click', () => this.toggleAngleMode());
    }

    // Speak result button in voice controls
    if (this.speakResultBtn) {
      this.speakResultBtn.addEventListener('click', () => {
        if (window.voiceManager) {
          window.voiceManager.speakCurrentResult();
        }
      });
    }

    // Update angle mode display
    this.updateAngleDisplay();

    // Update display
    this.updateDisplay();

    // Add scientific toggle functionality
    const sciToggle = document.getElementById('sciToggle');
    const basicGrid = document.getElementById('basicGrid');
    const sciGrid = document.getElementById('sciGrid');
    let sciVisible = false;

    if (sciToggle) {
      sciToggle.addEventListener('click', () => {
        sciVisible = !sciVisible;
        if (sciVisible) {
          basicGrid.classList.add('hidden');
          sciGrid.classList.remove('hidden');
          sciToggle.textContent = '🔬 Basic';
          sciToggle.classList.add('active');
        } else {
          basicGrid.classList.remove('hidden');
          sciGrid.classList.add('hidden');
          sciToggle.textContent = '🔬 Scientific';
          sciToggle.classList.remove('active');
        }
      });
    }
  }

  handleButtonClick(e) {
    const btn = e.currentTarget;
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    // Clear result flag when clicking any button except equals or speak
    if (action !== 'equals' && action !== 'speakResult' && action !== 'showHistory' && action !== 'clearHistory') {
      if (this.isResultShown) {
        this.clearAll();
        this.isResultShown = false;
      }
    }

    if (action) {
      this.handleAction(action);
    } else if (value !== undefined) {
      this.handleInput(value);
    }
  }

  handleInput(value) {
    // If result was just shown and user types a number, start fresh
    if (this.isResultShown) {
      this.clearAll();
      this.isResultShown = false;
    }

    // Prevent multiple decimal points in the same number
    if (value === '.') {
      const lastNumber = this.expression.split(/[\+\-\×\÷\^\(\)]/).pop();
      if (lastNumber && lastNumber.includes('.')) {
        return;
      }
    }

    // Prevent leading zeros (except 0.x)
    if (value === '0' && this.expression === '') {
      this.expression = '0';
      this.updateDisplay();
      return;
    }

    // If expression is '0' and value is not '.', replace the 0
    if (this.expression === '0' && value !== '.') {
      this.expression = value;
      this.updateDisplay();
      return;
    }

    this.expression += value;
    this.updateDisplay();
  }

  handleAction(action) {
    switch (action) {
      case 'clear':
        this.clearAll();
        break;
      case 'clearHistory':
        if (window.historyManager) {
          window.historyManager.clearHistory();
        }
        break;
      case 'showHistory':
        if (window.historyManager) {
          window.historyManager.openModal();
        }
        break;
      case 'backspace':
        this.backspace();
        break;
      case 'equals':
        this.calculate();
        break;
      case 'paren':
        this.toggleParentheses();
        break;
      case 'percent':
        this.percent();
        break;
      case 'add':
        this.addOperator('+');
        break;
      case 'subtract':
        this.addOperator('−');
        break;
      case 'multiply':
        this.addOperator('×');
        break;
      case 'divide':
        this.addOperator('÷');
        break;
      case 'power':
        this.addOperator('^');
        break;
      case 'sqrt':
        this.addFunction('√');
        break;
      case 'factorial':
        this.factorial();
        break;
      case 'pi':
        this.addConstant('π');
        break;
      case 'e':
        this.addConstant('e');
        break;
      case 'sin':
        this.addFunction('sin');
        break;
      case 'cos':
        this.addFunction('cos');
        break;
      case 'tan':
        this.addFunction('tan');
        break;
      case 'asin':
        this.addFunction('asin');
        break;
      case 'acos':
        this.addFunction('acos');
        break;
      case 'atan':
        this.addFunction('atan');
        break;
      case 'log':
        this.addFunction('log');
        break;
      case 'ln':
        this.addFunction('ln');
        break;
      case 'angleToggle':
        this.toggleAngleMode();
        break;
      case 'speakResult':
        if (window.voiceManager) {
          window.voiceManager.speakCurrentResult();
        }
        break;
      default:
        break;
    }
  }

  addOperator(operator) {
    if (this.isResultShown) {
      this.expression = this.displayValue;
      this.isResultShown = false;
    }

    // Remove trailing operator
    this.expression = this.expression.replace(/[\+\−\×\÷\^]$/, '');
    
    // If expression is empty, don't add operator
    if (this.expression === '' || this.expression === '0') {
      if (operator === '−') {
        this.expression = '−';
      }
      this.updateDisplay();
      return;
    }

    this.expression += operator;
    this.updateDisplay();
  }

  addFunction(func) {
    if (this.isResultShown) {
      this.expression = this.displayValue;
      this.isResultShown = false;
    }

    // Auto-insert multiplication if needed
    const lastChar = this.expression.slice(-1);
    if (lastChar && !['+', '−', '×', '÷', '^', '(', '√'].includes(lastChar) && lastChar !== '') {
      this.expression += '×';
    }

    this.expression += func + '(';
    this.updateDisplay();
  }

  addConstant(constant) {
    if (this.isResultShown) {
      this.expression = this.displayValue;
      this.isResultShown = false;
    }

    // Auto-insert multiplication if needed
    const lastChar = this.expression.slice(-1);
    if (lastChar && !['+', '−', '×', '÷', '^', '(', '√', 'π', 'e'].includes(lastChar) && lastChar !== '') {
      this.expression += '×';
    }

    this.expression += constant;
    this.updateDisplay();
  }

  toggleParentheses() {
    if (this.isResultShown) {
      this.expression = this.displayValue;
      this.isResultShown = false;
    }

    // Count open and close parentheses
    const openCount = (this.expression.match(/\(/g) || []).length;
    const closeCount = (this.expression.match(/\)/g) || []).length;

    if (openCount > closeCount) {
      // Add closing parenthesis
      this.expression += ')';
    } else {
      // Add opening parenthesis with auto-multiplication
      const lastChar = this.expression.slice(-1);
      if (lastChar && !['+', '−', '×', '÷', '^', '(', '√'].includes(lastChar) && lastChar !== '') {
        this.expression += '×';
      }
      this.expression += '(';
    }
    this.updateDisplay();
  }

  percent() {
    if (this.isResultShown) {
      this.expression = this.displayValue;
      this.isResultShown = false;
    }

    // Convert the last number to percentage
    const match = this.expression.match(/([\d.]+)$/);
    if (match) {
      const num = parseFloat(match[1]);
      if (!isNaN(num)) {
        const percent = num / 100;
        this.expression = this.expression.slice(0, -match[1].length) + String(percent);
        this.updateDisplay();
      }
    }
  }

  factorial() {
    if (this.isResultShown) {
      this.expression = this.displayValue;
      this.isResultShown = false;
    }

    // Get the last number in the expression
    const match = this.expression.match(/([\d.]+)$/);
    if (match) {
      const num = parseFloat(match[1]);
      if (!isNaN(num) && Number.isInteger(num) && num >= 0 && num <= 170) {
        // Calculate factorial
        let result = 1;
        for (let i = 2; i <= num; i++) {
          result *= i;
        }
        this.expression = this.expression.slice(0, -match[1].length) + String(result);
        this.updateDisplay();
      }
    }
  }

  backspace() {
    if (this.isResultShown) {
      this.clearAll();
      this.isResultShown = false;
      return;
    }
    this.expression = this.expression.slice(0, -1);
    this.updateDisplay();
  }

  clearAll() {
    this.expression = '';
    this.displayValue = '0';
    this.result = null;
    this.isResultShown = false;
    this.updateDisplay();
  }

  toggleAngleMode() {
    this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
    this.updateAngleDisplay();
  }

  updateAngleDisplay() {
    if (this.statAngle) {
      this.statAngle.textContent = this.angleMode;
    }
    if (this.angleToggleBtn) {
      this.angleToggleBtn.textContent = this.angleMode;
    }
  }

  calculate() {
    try {
      // Don't calculate if expression is empty
      if (!this.expression || this.expression.trim() === '') {
        return;
      }

      // Store the original expression for history
      const originalExpr = this.expression;

      // Prepare expression for evaluation
      let expr = this.expression;

      // Replace display symbols with JavaScript equivalents
      expr = expr.replace(/×/g, '*');
      expr = expr.replace(/÷/g, '/');
      expr = expr.replace(/−/g, '-');
      expr = expr.replace(/π/g, `(${Math.PI})`);
      expr = expr.replace(/e(?![xp])/g, `(${Math.E})`);

      // Handle power operator
      expr = expr.replace(/\^/g, '**');

      // Handle sqrt
      expr = expr.replace(/√\(/g, 'Math.sqrt(');
      // Also handle standalone √ (legacy) - if it appears without parentheses
      expr = expr.replace(/√([0-9.]+)/g, 'Math.sqrt($1)');

      // Handle factorial (x!) - we'll handle it before eval
      const factorialMatch = expr.match(/(\d+)!/g);
      if (factorialMatch) {
        factorialMatch.forEach(match => {
          const num = parseInt(match.slice(0, -1));
          if (!isNaN(num) && num >= 0 && num <= 170) {
            let fact = 1;
            for (let i = 2; i <= num; i++) fact *= i;
            expr = expr.replace(match, String(fact));
          }
        });
      }

      // Handle trigonometric functions with angle mode
      const angleFactor = this.angleMode === 'DEG' ? Math.PI / 180 : 1;
      
      // Replace sin, cos, tan with degree conversion
      expr = expr.replace(/sin\(/g, `Math.sin(${angleFactor}*`);
      expr = expr.replace(/cos\(/g, `Math.cos(${angleFactor}*`);
      expr = expr.replace(/tan\(/g, `Math.tan(${angleFactor}*`);
      
      // Handle inverse trig functions
      if (this.angleMode === 'DEG') {
        const inverseTrigPatterns = ['asin', 'acos', 'atan'];
        inverseTrigPatterns.forEach(func => {
          const regex = new RegExp(`${func}\\(([^)]+)\\)`, 'g');
          expr = expr.replace(regex, (match, content) => {
            return `(Math.${func}(${content})*180/Math.PI)`;
          });
        });
      } else {
        expr = expr.replace(/asin\(/g, 'Math.asin(');
        expr = expr.replace(/acos\(/g, 'Math.acos(');
        expr = expr.replace(/atan\(/g, 'Math.atan(');
      }

      // Handle log (base 10) and ln (base e)
      expr = expr.replace(/log\(/g, 'Math.log10(');
      expr = expr.replace(/ln\(/g, 'Math.log(');

      // Fix any double parentheses from our replacements
      expr = expr.replace(/\(\(/g, '(');
      expr = expr.replace(/\)\)/g, ')');
      
      // Count parentheses to ensure they're balanced
      let openCount = (expr.match(/\(/g) || []).length;
      let closeCount = (expr.match(/\)/g) || []).length;
      while (closeCount < openCount) {
        expr += ')';
        closeCount++;
      }

      // Evaluate the expression
      const result = new Function(`"use strict"; return (${expr})`)();

      // Check if result is a valid number
      if (typeof result !== 'number' || !isFinite(result)) {
        this.displayValue = 'Error';
        this.result = null;
        this.updateDisplay();
        return;
      }

      // Format the result
      let formattedResult = result;
      if (Number.isInteger(result) && Math.abs(result) < 1e15) {
        formattedResult = String(result);
      } else {
        formattedResult = parseFloat(result.toPrecision(12)).toString();
      }

      this.displayValue = formattedResult;
      this.result = result;

      // Show expression and result
      this.expression = originalExpr;
      this.isResultShown = true;

      // Add to history
      if (window.historyManager && originalExpr && formattedResult) {
        window.historyManager.addEntry(originalExpr, formattedResult);
      }

      // Update display
      this.updateDisplay();

    } catch (error) {
      console.error('Calculation error:', error);
      this.displayValue = 'Error';
      this.result = null;
      this.updateDisplay();
    }
  }

  updateDisplay() {
    // Update expression display
    if (this.expressionDisplay) {
      this.expressionDisplay.textContent = this.expression;
    }

    // Update result display
    if (this.resultDisplay) {
      if (this.isResultShown && this.displayValue !== 'Error') {
        this.resultDisplay.textContent = this.displayValue;
      } else if (this.expression === '') {
        this.resultDisplay.textContent = '0';
      } else {
        this.resultDisplay.textContent = this.displayValue || '0';
      }
    }

    // Update history preview
    if (window.historyManager) {
      window.historyManager.updateHistoryPreview();
    }
  }

  handleKeyboard(e) {
    const key = e.key;

    // Number keys (0-9)
    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      this.handleInput(key);
      return;
    }

    // Decimal point
    if (key === '.') {
      e.preventDefault();
      this.handleInput('.');
      return;
    }

    // Operators
    switch (key) {
      case '+':
        e.preventDefault();
        this.handleAction('add');
        break;
      case '-':
        e.preventDefault();
        this.handleAction('subtract');
        break;
      case '*':
        e.preventDefault();
        this.handleAction('multiply');
        break;
      case '/':
        e.preventDefault();
        this.handleAction('divide');
        break;
      case '^':
        e.preventDefault();
        this.handleAction('power');
        break;
      case 'Enter':
      case '=':
        e.preventDefault();
        this.handleAction('equals');
        break;
      case 'Backspace':
        e.preventDefault();
        this.handleAction('backspace');
        break;
      case 'Escape':
        e.preventDefault();
        this.handleAction('clear');
        break;
      case '(':
        e.preventDefault();
        this.handleAction('paren');
        break;
      case ')':
        e.preventDefault();
        this.handleAction('paren');
        break;
      case '%':
        e.preventDefault();
        this.handleAction('percent');
        break;
      default:
        break;
    }
  }
}

// Initialize calculator
let calculator;

document.addEventListener('DOMContentLoaded', () => {
  calculator = new Calculator();
  window.calculator = calculator;
});