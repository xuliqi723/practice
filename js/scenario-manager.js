/**
 * Scenario Manager - 场景管理器
 * 负责加载、查询和验证场景数据
 */

class ScenarioManager {
  constructor() {
    this.scenarios = [];
    this.allScenarios = []; // 保存所有50个题目
    this.loaded = false;
  }

  /**
   * 从内嵌数据加载场景
   * @returns {Promise<Array>} 场景数组
   */
  async loadScenarios() {
    try {
      // 使用内嵌的场景数据
      this.allScenarios = window.SCENARIOS_DATA || [];

      // 如果没有内嵌数据，尝试从 JSON 文件加载
      if (this.allScenarios.length === 0) {
        const response = await fetch('./data/scenarios.json');
        if (!response.ok) {
          throw new Error('Failed to load scenarios');
        }
        this.allScenarios = await response.json();
      }

      this.scenarios = [...this.allScenarios]; // 复制到当前使用的scenarios
      this.loaded = true;
      this.validateScenarios();
      return this.allScenarios;
    } catch (error) {
      console.error('Error loading scenarios:', error);
      throw error;
    }
  }

  /**
   * 验证场景数据完整性
   */
  validateScenarios() {
    this.scenarios.forEach((scenario, index) => {
      const required = ['id', 'level', 'title', 'description', 'fieldState', 'question', 'choices', 'ruleExplanation'];

      required.forEach(field => {
        if (!scenario[field]) {
          console.warn(`Scenario ${index} missing required field: ${field}`);
        }
      });

      // 验证至少有一个正确答案
      const hasCorrect = scenario.choices?.some(choice => choice.correct);
      if (!hasCorrect) {
        console.warn(`Scenario ${index} has no correct answer`);
      }

      // 验证答案数量
      if (scenario.choices?.length < 2) {
        console.warn(`Scenario ${index} has fewer than 2 choices`);
      }
    });
  }

  /**
   * 获取所有场景
   * @returns {Array} 场景数组
   */
  getAllScenarios() {
    return [...this.scenarios];
  }

  /**
   * 根据 ID 获取场景
   * @param {number} id - 场景 ID
   * @returns {Object|null} 场景对象
   */
  getScenarioById(id) {
    return this.scenarios.find(s => s.id === id) || null;
  }

  /**
   * 根据索引获取场景
   * @param {number} index - 场景索引
   * @returns {Object|null} 场景对象
   */
  getScenarioByIndex(index) {
    return this.scenarios[index] || null;
  }

  /**
   * 根据难度级别过滤场景
   * @param {string} level - 难度级别 ('beginner', 'intermediate', 'advanced')
   * @returns {Array} 过滤后的场景数组
   */
  getScenariosByLevel(level) {
    return this.scenarios.filter(s => s.level === level);
  }

  /**
   * 根据标签过滤场景
   * @param {string} tag - 标签
   * @returns {Array} 包含该标签的场景数组
   */
  getScenariosByTag(tag) {
    return this.scenarios.filter(s =>
      s.ruleExplanation?.tags?.includes(tag)
    );
  }

  /**
   * 获取场景总数
   * @returns {number} 场景数量
   */
  getScenarioCount() {
    return this.scenarios.length;
  }

  /**
   * 随机打乱场景顺序
   * @returns {Array} 打乱后的场景数组
   */
  shuffleScenarios() {
    const shuffled = [...this.scenarios];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    this.scenarios = shuffled;
    return this.scenarios;
  }

  /**
   * 随机选择指定数量的场景
   * @param {number} count - 要选择的场景数量
   * @returns {Array} 随机选择的场景数组
   */
  selectRandomScenarios(count) {
    // 从所有场景中随机选择
    const shuffled = [...this.allScenarios];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    this.scenarios = shuffled.slice(0, count);
    return this.scenarios;
  }

  /**
   * 获取所有难度级别
   * @returns {Array} 难度级别数组
   */
  getLevels() {
    const levels = [...new Set(this.scenarios.map(s => s.level))];
    return levels.sort((a, b) => {
      const order = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
      return order[a] - order[b];
    });
  }

  /**
   * 获取所有标签
   * @returns {Array} 标签数组
   */
  getAllTags() {
    const tags = new Set();
    this.scenarios.forEach(s => {
      s.ruleExplanation?.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }

  /**
   * 搜索场景
   * @param {string} query - 搜索关键词
   * @returns {Array} 匹配的场景数组
   */
  searchScenarios(query) {
    const lowerQuery = query.toLowerCase();
    return this.scenarios.filter(s =>
      s.title.toLowerCase().includes(lowerQuery) ||
      s.description.toLowerCase().includes(lowerQuery) ||
      s.question.toLowerCase().includes(lowerQuery) ||
      s.ruleExplanation?.content.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * 获取场景统计信息
   * @returns {Object} 统计信息对象
   */
  getStatistics() {
    return {
      total: this.scenarios.length,
      byLevel: {
        beginner: this.getScenariosByLevel('beginner').length,
        intermediate: this.getScenariosByLevel('intermediate').length,
        advanced: this.getScenariosByLevel('advanced').length
      },
      tags: this.getAllTags().length
    };
  }

  /**
   * 检查是否已加载
   * @returns {boolean} 是否已加载
   */
  isLoaded() {
    return this.loaded;
  }
}

// 创建单例实例
const scenarioManager = new ScenarioManager();

// 如果在浏览器环境中，暴露到 window 对象
if (typeof window !== 'undefined') {
  window.ScenarioManager = scenarioManager;
}
