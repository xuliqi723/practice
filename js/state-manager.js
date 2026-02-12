/**
 * State Manager - 状态管理系统
 * 使用观察者模式提供单一数据源
 */

class StateManager {
  constructor() {
    this.state = {
      currentScenarioIndex: 0,
      scenarios: [],
      score: 0,
      totalQuestions: 0,
      correctAnswers: 0,
      gameStatus: 'not-started', // 'not-started', 'playing', 'completed'
      showingExplanation: false,
      selectedAnswer: null,
      answered: false
    };

    this.subscribers = [];
  }

  /**
   * 获取当前状态
   */
  getState() {
    return { ...this.state };
  }

  /**
   * 更新状态
   * @param {Object} updates - 要更新的状态对象
   */
  setState(updates) {
    const oldState = { ...this.state };
    this.state = { ...this.state, ...updates };
    this.notify(oldState, this.state);
  }

  /**
   * 订阅状态变化
   * @param {Function} callback - 状态变化时调用的回调函数
   * @returns {Function} 取消订阅的函数
   */
  subscribe(callback) {
    this.subscribers.push(callback);

    // 返回取消订阅函数
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  /**
   * 通知所有订阅者
   * @param {Object} oldState - 旧状态
   * @param {Object} newState - 新状态
   */
  notify(oldState, newState) {
    this.subscribers.forEach(callback => {
      try {
        callback(newState, oldState);
      } catch (error) {
        console.error('Error in subscriber callback:', error);
      }
    });
  }

  /**
   * 获取当前场景
   */
  getCurrentScenario() {
    const { currentScenarioIndex, scenarios } = this.state;
    return scenarios[currentScenarioIndex] || null;
  }

  /**
   * 重置游戏状态
   */
  reset() {
    this.setState({
      currentScenarioIndex: 0,
      score: 0,
      correctAnswers: 0,
      gameStatus: 'not-started',
      showingExplanation: false,
      selectedAnswer: null,
      answered: false
    });
  }

  /**
   * 开始游戏
   */
  startGame() {
    this.setState({
      gameStatus: 'playing',
      currentScenarioIndex: 0,
      score: 0,
      correctAnswers: 0,
      answered: false
    });
  }

  /**
   * 选择答案
   * @param {string} answerId - 答案 ID
   */
  selectAnswer(answerId) {
    const scenario = this.getCurrentScenario();
    if (!scenario || this.state.answered) return;

    const selectedChoice = scenario.choices.find(c => c.id === answerId);
    if (!selectedChoice) return;

    const isCorrect = selectedChoice.correct;

    this.setState({
      selectedAnswer: answerId,
      answered: true,
      showingExplanation: true,
      correctAnswers: this.state.correctAnswers + (isCorrect ? 1 : 0),
      score: this.state.score + (isCorrect ? 10 : 0)
    });
  }

  /**
   * 进入下一场景
   */
  nextScenario() {
    const { currentScenarioIndex, scenarios } = this.state;

    if (currentScenarioIndex >= scenarios.length - 1) {
      // 游戏完成
      this.setState({
        gameStatus: 'completed'
      });
    } else {
      // 下一场景
      this.setState({
        currentScenarioIndex: currentScenarioIndex + 1,
        selectedAnswer: null,
        answered: false,
        showingExplanation: false
      });
    }
  }

  /**
   * 加载场景
   * @param {Array} scenarios - 场景数组
   */
  loadScenarios(scenarios) {
    this.setState({
      scenarios: scenarios,
      totalQuestions: scenarios.length
    });
  }
}

// 创建单例实例
const stateManager = new StateManager();

// 如果在浏览器环境中，暴露到 window 对象
if (typeof window !== 'undefined') {
  window.StateManager = stateManager;
}
