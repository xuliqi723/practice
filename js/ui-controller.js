/**
 * UI Controller - UI 交互控制器
 * 负责所有用户界面的更新和交互
 */

class UIController {
  constructor(stateManager) {
    this.stateManager = stateManager;
    this.elements = {};
  }

  /**
   * 初始化 UI（在 DOM 加载后调用）
   */
  init() {
    this.bindElements();
    this.setupEventListeners();
  }

  /**
   * 绑定 DOM 元素
   */
  bindElements() {
    this.elements = {
      // 屏幕
      welcomeScreen: document.getElementById('welcome-screen'),
      gameScreen: document.getElementById('game-screen'),
      completionScreen: document.getElementById('completion-screen'),

      // 欢迎屏幕
      startButton: document.getElementById('start-button'),

      // 游戏屏幕
      scenarioInfo: document.getElementById('scenario-info'),
      scenarioTitle: document.getElementById('scenario-title'),
      scenarioDescription: document.getElementById('scenario-description'),
      fieldInfo: document.getElementById('field-info'),
      questionText: document.getElementById('question-text'),
      choicesContainer: document.getElementById('choices-container'),
      feedbackPanel: document.getElementById('feedback-panel'),
      feedbackText: document.getElementById('feedback-text'),
      explanationPanel: document.getElementById('explanation-panel'),
      explanationTitle: document.getElementById('explanation-title'),
      explanationContent: document.getElementById('explanation-content'),
      officialRule: document.getElementById('official-rule'),
      tagsContainer: document.getElementById('tags-container'),
      nextButton: document.getElementById('next-button'),
      replayButton: document.getElementById('replay-animation'),
      progressBar: document.getElementById('progress-bar'),
      progressText: document.getElementById('progress-text'),
      scoreText: document.getElementById('score-text'),

      // 完成屏幕
      finalScore: document.getElementById('final-score'),
      finalPercentage: document.getElementById('final-percentage'),
      finalMessage: document.getElementById('final-message'),
      restartButton: document.getElementById('restart-button')
    };
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    if (this.elements.startButton) {
      this.elements.startButton.addEventListener('click', () => {
        this.stateManager.startGame();
      });
    }

    if (this.elements.nextButton) {
      this.elements.nextButton.addEventListener('click', () => {
        this.stateManager.nextScenario();
      });
    }

    if (this.elements.restartButton) {
      this.elements.restartButton.addEventListener('click', () => {
        // 通知 app 重新选择题目
        if (window.app && window.app.selectNewQuestions) {
          window.app.selectNewQuestions();
        }
        this.stateManager.reset();
        this.stateManager.startGame();
      });
    }
  }

  /**
   * 显示欢迎屏幕
   */
  showWelcomeScreen() {
    this.hideAllScreens();
    if (this.elements.welcomeScreen) {
      this.elements.welcomeScreen.classList.remove('hidden');
    }
  }

  /**
   * 显示游戏屏幕
   */
  showGameScreen() {
    this.hideAllScreens();
    if (this.elements.gameScreen) {
      this.elements.gameScreen.classList.remove('hidden');
    }
  }

  /**
   * 显示完成屏幕
   */
  showCompletionScreen() {
    this.hideAllScreens();
    if (this.elements.completionScreen) {
      this.elements.completionScreen.classList.remove('hidden');
    }
  }

  /**
   * 隐藏所有屏幕
   */
  hideAllScreens() {
    [this.elements.welcomeScreen, this.elements.gameScreen, this.elements.completionScreen]
      .forEach(screen => {
        if (screen) screen.classList.add('hidden');
      });
  }

  /**
   * 显示场景
   * @param {Object} scenario - 场景对象
   */
  displayScenario(scenario) {
    if (!scenario) return;

    // 显示场景信息
    if (this.elements.scenarioTitle) {
      this.elements.scenarioTitle.textContent = scenario.title;
    }

    if (this.elements.scenarioDescription) {
      this.elements.scenarioDescription.textContent = scenario.description;
    }

    // 显示场地信息
    if (this.elements.fieldInfo) {
      const { outs, inning } = scenario.fieldState;
      this.elements.fieldInfo.textContent = `${inning || ''} - ${outs} 人出局`;
    }

    // 显示问题
    if (this.elements.questionText) {
      this.elements.questionText.textContent = scenario.question;
    }

    // 显示选项
    this.displayChoices(scenario.choices);

    // 隐藏反馈和解释面板
    this.hideFeedback();
    this.hideExplanation();

    // 显示下一题按钮为禁用状态
    if (this.elements.nextButton) {
      this.elements.nextButton.disabled = true;
    }
  }

  /**
   * 显示选项
   * @param {Array} choices - 选项数组
   */
  displayChoices(choices) {
    if (!this.elements.choicesContainer) return;

    this.elements.choicesContainer.innerHTML = '';

    choices.forEach(choice => {
      const button = document.createElement('button');
      button.className = 'choice-button';
      button.textContent = choice.text;
      button.dataset.choiceId = choice.id;

      button.addEventListener('click', () => {
        this.handleChoiceClick(choice.id);
      });

      this.elements.choicesContainer.appendChild(button);
    });
  }

  /**
   * 处理选项点击
   * @param {string} choiceId - 选项 ID
   */
  handleChoiceClick(choiceId) {
    this.stateManager.selectAnswer(choiceId);
  }

  /**
   * 显示反馈
   * @param {string} choiceId - 选择的选项 ID
   * @param {Array} choices - 所有选项
   */
  displayFeedback(choiceId, choices) {
    const selectedChoice = choices.find(c => c.id === choiceId);
    if (!selectedChoice) return;

    // 更新选项按钮样式
    const buttons = this.elements.choicesContainer.querySelectorAll('.choice-button');
    buttons.forEach(button => {
      const btnChoiceId = button.dataset.choiceId;
      const btnChoice = choices.find(c => c.id === btnChoiceId);

      button.disabled = true;

      if (btnChoiceId === choiceId) {
        button.classList.add(selectedChoice.correct ? 'correct' : 'incorrect');
      } else if (btnChoice.correct) {
        button.classList.add('correct');
      }
    });

    // 显示反馈文本
    if (this.elements.feedbackText) {
      this.elements.feedbackText.textContent = selectedChoice.feedback;
    }

    if (this.elements.feedbackPanel) {
      this.elements.feedbackPanel.classList.remove('hidden');
      this.elements.feedbackPanel.classList.add(selectedChoice.correct ? 'correct' : 'incorrect');
    }

    // 启用下一题按钮
    if (this.elements.nextButton) {
      this.elements.nextButton.disabled = false;
    }
  }

  /**
   * 显示规则解释
   * @param {Object} ruleExplanation - 规则解释对象
   */
  displayExplanation(ruleExplanation) {
    if (!ruleExplanation) return;

    if (this.elements.explanationTitle) {
      this.elements.explanationTitle.textContent = ruleExplanation.title;
    }

    if (this.elements.explanationContent) {
      this.elements.explanationContent.textContent = ruleExplanation.content;
    }

    if (this.elements.officialRule) {
      this.elements.officialRule.textContent = `官方规则: ${ruleExplanation.officialRule}`;
    }

    // 显示标签
    if (this.elements.tagsContainer && ruleExplanation.tags) {
      this.elements.tagsContainer.innerHTML = '';
      ruleExplanation.tags.forEach(tag => {
        const tagSpan = document.createElement('span');
        tagSpan.className = 'tag';
        tagSpan.textContent = tag;
        this.elements.tagsContainer.appendChild(tagSpan);
      });
    }

    if (this.elements.explanationPanel) {
      this.elements.explanationPanel.classList.remove('hidden');
    }
  }

  /**
   * 隐藏反馈
   */
  hideFeedback() {
    if (this.elements.feedbackPanel) {
      this.elements.feedbackPanel.classList.add('hidden');
      this.elements.feedbackPanel.classList.remove('correct', 'incorrect');
    }
  }

  /**
   * 隐藏解释
   */
  hideExplanation() {
    if (this.elements.explanationPanel) {
      this.elements.explanationPanel.classList.add('hidden');
    }
  }

  /**
   * 更新进度条
   * @param {number} current - 当前场景索引
   * @param {number} total - 总场景数
   */
  updateProgress(current, total) {
    const percentage = total > 0 ? ((current + 1) / total) * 100 : 0;

    if (this.elements.progressBar) {
      this.elements.progressBar.style.width = `${percentage}%`;
    }

    if (this.elements.progressText) {
      this.elements.progressText.textContent = `${current + 1} / ${total}`;
    }
  }

  /**
   * 更新得分显示
   * @param {number} score - 当前得分
   */
  updateScore(score) {
    if (this.elements.scoreText) {
      this.elements.scoreText.textContent = `得分: ${score}`;
    }
  }

  /**
   * 显示完成总结
   * @param {Object} state - 游戏状态
   */
  displayCompletionSummary(state) {
    const { score, correctAnswers, totalQuestions } = state;
    const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    if (this.elements.finalScore) {
      this.elements.finalScore.textContent = `${score} 分`;
    }

    if (this.elements.finalPercentage) {
      this.elements.finalPercentage.textContent = `正确率: ${correctAnswers}/${totalQuestions} (${percentage}%)`;
    }

    // 根据正确率显示不同的消息
    let message = '';
    if (percentage >= 90) {
      message = '太棒了！你对棒球规则掌握得非常好！';
    } else if (percentage >= 70) {
      message = '做得不错！继续学习会更好！';
    } else if (percentage >= 50) {
      message = '还不错！多练习会有进步！';
    } else {
      message = '继续努力！多了解棒球规则会更有趣！';
    }

    if (this.elements.finalMessage) {
      this.elements.finalMessage.textContent = message;
    }
  }

  /**
   * 重置 UI 状态
   */
  reset() {
    this.hideFeedback();
    this.hideExplanation();
    this.updateProgress(0, 0);
    this.updateScore(0);
  }
}

// 如果在浏览器环境中，暴露到 window 对象
if (typeof window !== 'undefined') {
  window.UIController = UIController;
}
