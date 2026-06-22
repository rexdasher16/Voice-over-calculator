// js/voice.js
// Voice narration module using SpeechSynthesis API

class VoiceManager {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voices = [];
    this.selectedVoice = null;
    this.volume = 0.8;
    this.rate = 1.0;
    this.pitch = 1.0;
    this.isSpeaking = false;
    this.utterance = null;
    
    this.voiceSelect = document.getElementById('voiceSelect');
    this.volumeSlider = document.getElementById('volumeSlider');
    this.speedSlider = document.getElementById('speedSlider');
    this.speakBtn = document.getElementById('speakResultBtn');
    
    this.init();
  }

  init() {
    // Load available voices
    this.loadVoices();
    
    // Handle voice loading (async)
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = () => this.loadVoices();
    }

    // Event listeners
    this.volumeSlider.addEventListener('input', (e) => {
      this.volume = parseFloat(e.target.value);
    });

    this.speedSlider.addEventListener('input', (e) => {
      this.rate = parseFloat(e.target.value);
    });

    this.voiceSelect.addEventListener('change', (e) => {
      const voiceName = e.target.value;
      this.selectedVoice = this.voices.find(v => v.name === voiceName) || null;
    });

    this.speakBtn.addEventListener('click', () => {
      this.speakCurrentResult();
    });

    // Global keyboard shortcut for speaking (Ctrl+Shift+S)
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'S' || e.key === 's')) {
        e.preventDefault();
        this.speakCurrentResult();
      }
    });
  }

  loadVoices() {
    const availableVoices = this.synth.getVoices();
    // Filter for English voices only
    this.voices = availableVoices.filter(voice => 
      voice.lang && voice.lang.startsWith('en')
    );

    if (this.voices.length === 0) {
      // Fallback: if no English voices, use all available
      this.voices = availableVoices;
    }

    this.populateVoiceList();
    
    // Set default voice (first English voice or first available)
    if (this.voices.length > 0) {
      this.selectedVoice = this.voices[0];
      this.voiceSelect.value = this.selectedVoice.name;
    }
  }

  populateVoiceList() {
    this.voiceSelect.innerHTML = '';
    if (this.voices.length === 0) {
      const option = document.createElement('option');
      option.textContent = 'No voices available';
      option.value = '';
      this.voiceSelect.appendChild(option);
      return;
    }

    this.voices.forEach(voice => {
      const option = document.createElement('option');
      option.textContent = `${voice.name} (${voice.lang})`;
      option.value = voice.name;
      this.voiceSelect.appendChild(option);
    });
  }

  speak(text) {
    if (!text || text.trim() === '' || text === 'Error' || text === 'Infinity' || text === '-Infinity' || text === 'NaN') {
      return;
    }

    // Cancel any ongoing speech
    this.cancel();

    this.utterance = new SpeechSynthesisUtterance(text);
    this.utterance.voice = this.selectedVoice;
    this.utterance.volume = this.volume;
    this.utterance.rate = this.rate;
    this.utterance.pitch = this.pitch;

    this.utterance.onstart = () => {
      this.isSpeaking = true;
      this.speakBtn.textContent = '🔊 speaking...';
      this.speakBtn.style.opacity = '0.7';
    };

    this.utterance.onend = () => {
      this.isSpeaking = false;
      this.speakBtn.textContent = '🔊';
      this.speakBtn.style.opacity = '1';
    };

    this.utterance.onerror = () => {
      this.isSpeaking = false;
      this.speakBtn.textContent = '🔊';
      this.speakBtn.style.opacity = '1';
    };

    this.synth.speak(this.utterance);
  }

  cancel() {
    if (this.synth.speaking) {
      this.synth.cancel();
    }
    this.isSpeaking = false;
    this.speakBtn.textContent = '🔊';
    this.speakBtn.style.opacity = '1';
  }

  speakCurrentResult() {
    const resultDisplay = document.getElementById('resultDisplay');
    const resultText = resultDisplay.textContent.trim();
    
    if (resultText && resultText !== '0' && resultText !== 'Error' && resultText !== 'Infinity' && resultText !== '-Infinity') {
      // Clean up the text for better speech
      let speakText = resultText;
      // Replace mathematical symbols with words
      speakText = speakText.replace(/×/g, ' times ');
      speakText = speakText.replace(/÷/g, ' divided by ');
      speakText = speakText.replace(/−/g, ' minus ');
      speakText = speakText.replace(/\+/g, ' plus ');
      speakText = speakText.replace(/π/g, ' pi ');
      speakText = speakText.replace(/√/g, ' square root of ');
      speakText = speakText.replace(/²/g, ' squared ');
      speakText = speakText.replace(/³/g, ' cubed ');
      
      this.speak(speakText);
    } else {
      // If no valid result, speak the expression if available
      const expressionDisplay = document.getElementById('expressionDisplay');
      const expr = expressionDisplay.textContent.trim();
      if (expr && expr !== '') {
        this.speak(expr);
      }
    }
  }

  // Public method to speak a custom message (used for history playback)
  speakCustom(text) {
    if (text) this.speak(text);
  }
}

// Initialize voice manager when DOM is ready
let voiceManager;

document.addEventListener('DOMContentLoaded', () => {
  voiceManager = new VoiceManager();
});

// Export for use in other modules
window.voiceManager = voiceManager;