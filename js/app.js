/**
 * App Controller - 应用主控制器
 * 协调各模块工作，管理应用生命周期
 */

class App {
  constructor() {
    this.stateManager = window.StateManager;
    this.scenarioManager = window.ScenarioManager;
    this.uiController = null;
    this.fieldRenderer = null;
    this.fieldConfig = null;
  }

  /**
   * 初始化应用
   */
  async init() {
    try {
      console.log('Initializing Baseball Rules Game...');

      // 加载场地配置
      await this.loadFieldConfig();

      // 初始化 SVG 场地
      this.initializeField();

      // 加载场景数据
      await this.loadScenarios();

      // 初始化 UI 控制器
      this.uiController = new UIController(this.stateManager);
      this.uiController.init();

      // 订阅状态变化
      this.subscribeToStateChanges();

      // 设置重播动画按钮
      this.setupReplayButton();

      // 显示欢迎屏幕
      this.uiController.showWelcomeScreen();

      console.log('Application initialized successfully');
    } catch (error) {
      console.error('Failed to initialize application:', error);
      this.showError('应用初始化失败，请刷新页面重试。');
    }
  }

  /**
   * 设置重播动画按钮
   */
  setupReplayButton() {
    const replayButton = document.getElementById('replay-animation');
    if (replayButton) {
      replayButton.addEventListener('click', () => {
        const scenario = this.stateManager.getCurrentScenario();
        if (scenario && this.fieldRenderer.playScenarioAnimation) {
          this.fieldRenderer.playScenarioAnimation(scenario.fieldState);
        }
      });
    }
  }

  /**
   * 加载场地配置
   */
  async loadFieldConfig() {
    try {
      // 使用内嵌的场地配置
      this.fieldConfig = window.FIELD_CONFIG || null;

      // 如果没有内嵌配置，尝试从 JSON 文件加载
      if (!this.fieldConfig) {
        const response = await fetch('./data/field-config.json');
        if (!response.ok) {
          throw new Error('Failed to load field config');
        }
        this.fieldConfig = await response.json();
      }

      console.log('Field config loaded');
    } catch (error) {
      console.error('Error loading field config:', error);
      throw error;
    }
  }

  /**
   * 初始化 SVG 场地
   */
  initializeField() {
    const svgElement = document.getElementById('baseball-field');
    if (!svgElement) {
      throw new Error('SVG element not found');
    }

    this.fieldRenderer = new FieldRenderer(svgElement, this.fieldConfig);
    console.log('Field renderer initialized');
  }

  /**
   * 加载场景数据
   */
  async loadScenarios() {
    try {
      const scenarios = await this.scenarioManager.loadScenarios();

      // 每次测试随机选择5个题目
      this.selectNewQuestions();

      console.log(`Loaded ${scenarios.length} scenarios, selected 5 random questions for this test`);
    } catch (error) {
      console.error('Error loading scenarios:', error);
      throw error;
    }
  }

  /**
   * 选择新的随机题目
   */
  selectNewQuestions() {
    // 重新随机选择5个题目
    this.scenarioManager.selectRandomScenarios(5);
    this.stateManager.loadScenarios(this.scenarioManager.getAllScenarios());
  }

  /**
   * 订阅状态变化
   */
  subscribeToStateChanges() {
    this.stateManager.subscribe((newState, oldState) => {
      this.handleStateChange(newState, oldState);
    });
  }

  /**
   * 处理状态变化
   * @param {Object} newState - 新状态
   * @param {Object} oldState - 旧状态
   */
  handleStateChange(newState, oldState) {
    // 游戏状态变化
    if (newState.gameStatus !== oldState.gameStatus) {
      this.handleGameStatusChange(newState.gameStatus);
    }

    // 场景变化
    if (newState.currentScenarioIndex !== oldState.currentScenarioIndex ||
        newState.gameStatus === 'playing' && oldState.gameStatus !== 'playing') {
      this.handleScenarioChange(newState);
    }

    // 答案选择
    if (newState.answered && !oldState.answered) {
      this.handleAnswerSelected(newState);
    }

    // 更新进度和得分
    this.uiController.updateProgress(newState.currentScenarioIndex, newState.totalQuestions);
    this.uiController.updateScore(newState.score);
  }

  /**
   * 处理游戏状态变化
   * @param {string} status - 游戏状态
   */
  handleGameStatusChange(status) {
    switch (status) {
      case 'not-started':
        this.uiController.showWelcomeScreen();
        this.fieldRenderer.reset();
        break;

      case 'playing':
        this.uiController.showGameScreen();
        break;

      case 'completed':
        this.handleGameCompletion();
        break;
    }
  }

  /**
   * 处理场景变化
   * @param {Object} state - 当前状态
   */
  handleScenarioChange(state) {
    const scenario = this.stateManager.getCurrentScenario();

    if (!scenario) {
      console.error('No scenario found');
      return;
    }

    // 显示场景 UI
    this.uiController.displayScenario(scenario);

    // 播放场景动画
    if (this.fieldRenderer.playScenarioAnimation) {
      this.fieldRenderer.playScenarioAnimation(scenario.fieldState);
    } else {
      // 备用：直接更新场地
      this.fieldRenderer.updateField(scenario.fieldState);
    }
  }

  /**
   * 处理答案选择
   * @param {Object} state - 当前状态
   */
  handleAnswerSelected(state) {
    const scenario = this.stateManager.getCurrentScenario();

    if (!scenario) return;

    // 显示反馈
    this.uiController.displayFeedback(state.selectedAnswer, scenario.choices);

    // 显示规则解释
    this.uiController.displayExplanation(scenario.ruleExplanation);
  }

  /**
   * 处理游戏完成
   */
  handleGameCompletion() {
    const state = this.stateManager.getState();
    this.uiController.displayCompletionSummary(state);
    this.uiController.showCompletionScreen();
  }

  /**
   * 显示错误消息
   * @param {string} message - 错误消息
   */
  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #ef4444;
      color: white;
      padding: 15px 30px;
      border-radius: 8px;
      z-index: 9999;
      font-size: 16px;
    `;
    document.body.appendChild(errorDiv);

    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
}

// 当 DOM 加载完成后初始化应用
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();

    // 暴露到 window 对象，便于调试
    window.app = app;
  });
}
