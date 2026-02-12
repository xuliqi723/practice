/**
 * Field Renderer - SVG 棒球场渲染器
 * 负责创建和更新 SVG 棒球场
 */

class FieldRenderer {
  constructor(svgElement, config) {
    this.svg = svgElement;
    this.config = config;
    this.init();
  }

  /**
   * 初始化 SVG
   */
  init() {
    this.svg.setAttribute('viewBox', this.config.viewBox);
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    this.createArrowMarkers();
    this.createFieldLayers();
    this.renderStaticField();
  }

  /**
   * 创建SVG箭头标记
   */
  createArrowMarkers() {
    const defs = this.createSVGElement('defs', {});

    // 跑者轨迹箭头 (黄色)
    const runnerArrow = this.createSVGElement('marker', {
      id: 'runner-arrow',
      markerWidth: '10',
      markerHeight: '10',
      refX: '9',
      refY: '3',
      orient: 'auto',
      markerUnits: 'strokeWidth'
    });
    const runnerPath = this.createSVGElement('path', {
      d: 'M0,0 L0,6 L9,3 z',
      fill: '#fbbf24'
    });
    runnerArrow.appendChild(runnerPath);

    // 球飞行轨迹箭头 (白色)
    const ballArrow = this.createSVGElement('marker', {
      id: 'ball-arrow',
      markerWidth: '8',
      markerHeight: '8',
      refX: '7',
      refY: '3',
      orient: 'auto',
      markerUnits: 'strokeWidth'
    });
    const ballPath = this.createSVGElement('path', {
      d: 'M0,0 L0,6 L7,3 z',
      fill: '#ffffff',
      opacity: '0.8'
    });
    ballArrow.appendChild(ballPath);

    defs.appendChild(runnerArrow);
    defs.appendChild(ballArrow);
    this.svg.appendChild(defs);
  }

  /**
   * 创建场地分层
   */
  createFieldLayers() {
    this.layers = {
      background: this.createLayer('background'),
      outfield: this.createLayer('outfield'),
      infield: this.createLayer('infield'),
      bases: this.createLayer('bases'),
      lines: this.createLayer('lines'),
      defense: this.createLayer('defense'),
      batter: this.createLayer('batter'),
      runners: this.createLayer('runners'),
      ball: this.createLayer('ball'),
      labels: this.createLayer('labels')
    };
  }

  /**
   * 创建图层
   */
  createLayer(id) {
    const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    layer.setAttribute('id', `layer-${id}`);
    this.svg.appendChild(layer);
    return layer;
  }

  /**
   * 渲染静态场地元素
   */
  renderStaticField() {
    this.renderBackground();
    this.renderOutfield();
    this.renderInfield();
    this.renderBases();
    this.renderLines();
  }

  /**
   * 渲染背景
   */
  renderBackground() {
    const rect = this.createSVGElement('rect', {
      x: 0,
      y: 0,
      width: 400,
      height: 400,
      fill: this.config.colors.background
    });
    this.layers.background.appendChild(rect);
  }

  /**
   * 渲染外野
   */
  renderOutfield() {
    const { homePlate } = this.config.positions;
    const { outfieldRadius } = this.config.dimensions;

    const outfield = this.createSVGElement('path', {
      d: `M ${homePlate.x - outfieldRadius} ${homePlate.y}
          A ${outfieldRadius} ${outfieldRadius} 0 0 1 ${homePlate.x + outfieldRadius} ${homePlate.y}
          L ${homePlate.x} ${homePlate.y - outfieldRadius}
          Z`,
      fill: this.config.colors.grass
    });
    this.layers.outfield.appendChild(outfield);
  }

  /**
   * 渲染内野
   */
  renderInfield() {
    const { homePlate, firstBase, secondBase, thirdBase } = this.config.positions;

    // 内野土地（菱形）
    const diamond = this.createSVGElement('path', {
      d: `M ${homePlate.x} ${homePlate.y}
          L ${firstBase.x} ${firstBase.y}
          L ${secondBase.x} ${secondBase.y}
          L ${thirdBase.x} ${thirdBase.y}
          Z`,
      fill: this.config.colors.dirt
    });
    this.layers.infield.appendChild(diamond);

    // 投手丘
    const { pitcherMound } = this.config.positions;
    const mound = this.createSVGElement('circle', {
      cx: pitcherMound.x,
      cy: pitcherMound.y,
      r: 10,
      fill: this.config.colors.pitcherMound,
      stroke: this.config.colors.baseLine,
      'stroke-width': 1
    });
    this.layers.infield.appendChild(mound);
  }

  /**
   * 渲染垒包
   */
  renderBases() {
    const { homePlate, firstBase, secondBase, thirdBase } = this.config.positions;
    const { baseSize } = this.config.dimensions;

    // 本垒（五边形）
    const home = this.createSVGElement('path', {
      d: `M ${homePlate.x} ${homePlate.y - baseSize/2}
          L ${homePlate.x + baseSize/2} ${homePlate.y}
          L ${homePlate.x} ${homePlate.y + baseSize/2}
          L ${homePlate.x - baseSize/2} ${homePlate.y}
          Z`,
      fill: this.config.colors.base,
      stroke: '#000',
      'stroke-width': 0.5
    });
    this.layers.bases.appendChild(home);

    // 一垒、二垒、三垒（正方形，旋转45度）
    [
      { pos: firstBase, label: '1B', id: 'first' },
      { pos: secondBase, label: '2B', id: 'second' },
      { pos: thirdBase, label: '3B', id: 'third' }
    ].forEach(({ pos, label, id }) => {
      const base = this.createSVGElement('rect', {
        x: pos.x - baseSize/2,
        y: pos.y - baseSize/2,
        width: baseSize,
        height: baseSize,
        fill: this.config.colors.base,
        stroke: '#000',
        'stroke-width': 0.5,
        transform: `rotate(45 ${pos.x} ${pos.y})`,
        'data-base': id
      });
      this.layers.bases.appendChild(base);

      // 垒包标签
      const labelText = this.createSVGElement('text', {
        x: pos.x,
        y: pos.y - 15,
        'text-anchor': 'middle',
        'font-size': '10',
        'font-weight': 'bold',
        fill: '#ffffff',
        'class': 'base-label'
      });
      labelText.textContent = label;
      this.layers.labels.appendChild(labelText);
    });
  }

  /**
   * 渲染边线
   */
  renderLines() {
    const { homePlate, firstBase, thirdBase } = this.config.positions;

    // 一垒边线
    const firstBaseLine = this.createSVGElement('line', {
      x1: homePlate.x,
      y1: homePlate.y,
      x2: firstBase.x + 100,
      y2: firstBase.y - 100,
      stroke: this.config.colors.baseLine,
      'stroke-width': 2,
      'stroke-dasharray': '5,5'
    });
    this.layers.lines.appendChild(firstBaseLine);

    // 三垒边线
    const thirdBaseLine = this.createSVGElement('line', {
      x1: homePlate.x,
      y1: homePlate.y,
      x2: thirdBase.x - 100,
      y2: thirdBase.y - 100,
      stroke: this.config.colors.baseLine,
      'stroke-width': 2,
      'stroke-dasharray': '5,5'
    });
    this.layers.lines.appendChild(thirdBaseLine);
  }

  /**
   * 渲染跑者
   * @param {Object} runners - 跑者状态对象 { first: {...}, second: {...}, third: {...} }
   * @param {Object} fieldState - 场地状态(用于判断跑者意图)
   */
  renderRunners(runners, fieldState = null) {
    this.clearLayer('runners');

    const basePositions = {
      first: this.config.positions.firstBase,
      second: this.config.positions.secondBase,
      third: this.config.positions.thirdBase
    };

    Object.entries(runners).forEach(([base, runner]) => {
      if (runner && basePositions[base]) {
        const pos = basePositions[base];
        const { playerRadius } = this.config.dimensions;

        const runnerCircle = this.createSVGElement('circle', {
          cx: pos.x,
          cy: pos.y + 15,
          r: playerRadius,
          fill: runner.team === 'home' ? '#1e40af' : '#dc2626',
          stroke: '#ffffff',
          'stroke-width': 2,
          'class': 'runner runner-ready'
        });
        this.layers.runners.appendChild(runnerCircle);

        // 跑者标签
        const label = this.createSVGElement('text', {
          x: pos.x,
          y: pos.y + 18,
          'text-anchor': 'middle',
          'font-size': '8',
          'font-weight': 'bold',
          fill: '#ffffff',
          'class': 'runner-label'
        });
        label.textContent = 'R';
        this.layers.runners.appendChild(label);

        // 渲染跑者意图提示
        if (fieldState) {
          const intent = this.determineRunnerIntent(base, runner, fieldState);
          if (intent) {
            this.renderRunnerIntent(base, intent);
          }
        }
      }
    });
  }

  /**
   * 判断跑者移动意图
   * @param {String} base - 垒包位置
   * @param {Object} runner - 跑者对象
   * @param {Object} fieldState - 场地状态
   * @returns {String} 意图类型
   */
  determineRunnerIntent(base, runner, fieldState) {
    const { ballLocation, outs } = fieldState;

    if (!ballLocation) return null;

    // 飞球 + 可触垒 = 触垒跑
    if (ballLocation.type === 'flyBall' && runner.canTag) {
      return 'tagUp';
    }

    // 三垒跑者 + 滚地球/飞球 = 冲本垒
    if (base === 'third' && (ballLocation.type === 'groundBall' || ballLocation.type === 'flyBall')) {
      return 'goHome';
    }

    // 强迫进垒情况 (不能触垒 + 滚地球)
    if (!runner.canTag && ballLocation.type === 'groundBall') {
      return 'advance';
    }

    return null;
  }

  /**
   * 渲染跑者意图标签
   * @param {String} base - 垒包位置
   * @param {String} intent - 意图类型
   */
  renderRunnerIntent(base, intent) {
    const basePositions = {
      first: this.config.positions.firstBase,
      second: this.config.positions.secondBase,
      third: this.config.positions.thirdBase
    };

    const pos = basePositions[base];
    if (!pos) return;

    // 意图文字映射
    const intentLabels = {
      'tagUp': '触垒',
      'goHome': '冲本垒',
      'advance': '冲垒',
      'steal': '盗垒'
    };

    const intentText = this.createSVGElement('text', {
      x: pos.x,
      y: pos.y - 5,
      'text-anchor': 'middle',
      'font-size': '10',
      'font-weight': 'bold',
      fill: '#fbbf24',
      'class': 'runner-intent fade-in'
    });
    intentText.textContent = intentLabels[intent] || '';
    this.layers.labels.appendChild(intentText);

    // 渲染跑者移动轨迹
    this.renderRunnerPath(base, intent);
  }

  /**
   * 渲染跑者移动轨迹
   * @param {String} fromBase - 起始垒包
   * @param {String} intent - 意图类型
   */
  renderRunnerPath(fromBase, intent) {
    const positions = this.config.positions;
    let startPos, endPos;

    // 确定起点和终点
    switch (fromBase) {
      case 'first':
        startPos = positions.firstBase;
        endPos = intent === 'advance' ? positions.secondBase : positions.secondBase;
        break;
      case 'second':
        startPos = positions.secondBase;
        endPos = positions.thirdBase;
        break;
      case 'third':
        startPos = positions.thirdBase;
        endPos = positions.homePlate;
        break;
      default:
        return;
    }

    // 调整起点位置(跑者实际位置在垒包上方)
    const adjustedStart = {
      x: startPos.x,
      y: startPos.y + 15
    };

    // 创建曲线路径(二次贝塞尔曲线)
    const controlX = (adjustedStart.x + endPos.x) / 2 + 20;
    const controlY = (adjustedStart.y + endPos.y) / 2 - 20;

    const path = this.createSVGElement('path', {
      d: `M ${adjustedStart.x} ${adjustedStart.y} Q ${controlX} ${controlY} ${endPos.x} ${endPos.y}`,
      stroke: '#fbbf24',
      'stroke-width': '2',
      'stroke-dasharray': '5,3',
      fill: 'none',
      'marker-end': 'url(#runner-arrow)',
      'class': 'runner-path'
    });

    this.layers.runners.appendChild(path);
  }

  /**
   * 渲染击球员
   * @param {String} team - 球队('home' 或 'away')
   */
  renderBatter(team = 'away') {
    // 先清空击球员层，避免重复渲染
    this.clearLayer('batter');

    const homePos = this.config.positions.homePlate;
    const { playerRadius } = this.config.dimensions;

    // 击球员位置在本垒右侧(右打者)
    const batterX = homePos.x + 25;
    const batterY = homePos.y + 10;

    // 添加打击区底座(浅色圆圈背景)
    const batterBase = this.createSVGElement('circle', {
      cx: batterX,
      cy: batterY,
      r: playerRadius + 3,
      fill: 'none',
      stroke: team === 'home' ? '#3b82f6' : '#ef4444',
      'stroke-dasharray': '3,2',
      'class': 'batter-base'
    });
    this.layers.batter.appendChild(batterBase);

    // 击球员主体
    const batterCircle = this.createSVGElement('circle', {
      cx: batterX,
      cy: batterY,
      r: playerRadius,
      fill: team === 'home' ? '#1e40af' : '#dc2626',
      stroke: '#ffffff',
      'stroke-width': 2,
      'class': 'batter'
    });
    this.layers.batter.appendChild(batterCircle);

    // 击球员标签
    const label = this.createSVGElement('text', {
      x: batterX,
      y: batterY + 3,
      'text-anchor': 'middle',
      'font-size': '8',
      'font-weight': 'bold',
      fill: '#ffffff'
    });
    label.textContent = 'B';
    this.layers.batter.appendChild(label);

    // 击球员名称标签 - 放在labels层
    const nameLabel = this.createSVGElement('text', {
      x: batterX,
      y: batterY + 20,
      'text-anchor': 'middle',
      'font-size': '9',
      'font-weight': 'bold',
      fill: '#fbbf24',
      'class': 'batter-label fade-in'
    });
    nameLabel.textContent = '击球员';
    this.layers.labels.appendChild(nameLabel);
  }

  /**
   * 渲染防守球员
   * @param {Array} positions - 防守位置数组
   */
  renderDefense(positions = []) {
    this.clearLayer('defense');

    positions.forEach(position => {
      const pos = this.config.defensePositions[position];
      if (pos) {
        const { playerRadius } = this.config.dimensions;

        const defenseCircle = this.createSVGElement('circle', {
          cx: pos.x,
          cy: pos.y,
          r: playerRadius,
          fill: '#f59e0b',
          stroke: '#ffffff',
          'stroke-width': 2,
          opacity: 0.7,
          'class': 'defense'
        });
        this.layers.defense.appendChild(defenseCircle);
      }
    });
  }

  /**
   * 渲染球
   * @param {Object} ballLocation - 球的位置 { position: 'rightField', type: 'flyBall' }
   */
  renderBall(ballLocation) {
    this.clearLayer('ball');

    if (!ballLocation || !ballLocation.position) return;

    const pos = this.config.ballPositions[ballLocation.position];
    if (!pos) return;

    const { ballRadius } = this.config.dimensions;

    // 球
    const ball = this.createSVGElement('circle', {
      cx: pos.x,
      cy: pos.y,
      r: ballRadius,
      fill: '#ffffff',
      stroke: '#000000',
      'stroke-width': 1,
      'class': 'ball'
    });
    this.layers.ball.appendChild(ball);

    // 球的类型标签
    if (ballLocation.type) {
      const typeLabel = this.createSVGElement('text', {
        x: pos.x,
        y: pos.y - 12,
        'text-anchor': 'middle',
        'font-size': '8',
        fill: '#ffffff',
        'class': 'ball-type'
      });
      typeLabel.textContent = ballLocation.type === 'flyBall' ? '飞球' :
                              ballLocation.type === 'groundBall' ? '滚地球' : '';
      this.layers.ball.appendChild(typeLabel);
    }
  }

  /**
   * 更新场地状态
   * @param {Object} fieldState - 场地状态
   */
  updateField(fieldState) {
    // 先清空动态元素
    this.reset();

    // 延迟渲染，创建动画效果
    setTimeout(() => {
      if (fieldState.defense) {
        this.renderDefense(fieldState.defense);
      }
    }, 100);

    setTimeout(() => {
      // 渲染击球员
      this.renderBatter(fieldState.inning === '上半局' ? 'away' : 'home');
    }, 200);

    setTimeout(() => {
      if (fieldState.ballLocation) {
        this.renderBall(fieldState.ballLocation);
      }
    }, 300);

    setTimeout(() => {
      if (fieldState.runners) {
        this.renderRunners(fieldState.runners, fieldState);
      }
    }, 500);
  }

  /**
   * 播放场景动画
   * @param {Object} fieldState - 场地状态
   */
  playScenarioAnimation(fieldState) {
    this.reset();

    // 动画序列
    const animations = [];

    // 1. 显示防守球员
    animations.push(() => {
      return new Promise(resolve => {
        if (fieldState.defense) {
          this.renderDefense(fieldState.defense);
        }
        setTimeout(resolve, 500);
      });
    });

    // 2. 显示击球员
    animations.push(() => {
      return new Promise(resolve => {
        this.renderBatter(fieldState.inning === '上半局' ? 'away' : 'home');
        setTimeout(resolve, 300);
      });
    });

    // 3. 显示跑者（如果有）
    if (fieldState.runners && Object.keys(fieldState.runners).length > 0) {
      animations.push(() => {
        return new Promise(resolve => {
          this.renderRunners(fieldState.runners, fieldState);
          setTimeout(resolve, 500);
        });
      });
    }

    // 4. 球的动画
    if (fieldState.ballLocation) {
      animations.push(() => {
        return new Promise(resolve => {
          this.animateBall(fieldState.ballLocation);
          setTimeout(resolve, 800);
        });
      });

      // 5. 如果是飞球被接住，显示接球动画
      if (fieldState.ballLocation.type === 'flyBall') {
        animations.push(() => {
          return new Promise(resolve => {
            this.animateCatch(fieldState.ballLocation.position);
            setTimeout(resolve, 500);
          });
        });
      }
    }

    // 执行动画序列
    this.runAnimationSequence(animations);
  }

  /**
   * 执行动画序列
   */
  async runAnimationSequence(animations) {
    for (const animation of animations) {
      await animation();
    }
  }

  /**
   * 球的飞行动画
   */
  animateBall(ballLocation) {
    if (!ballLocation || !ballLocation.position) return;

    const pos = this.config.ballPositions[ballLocation.position];
    if (!pos) return;

    const { ballRadius } = this.config.dimensions;
    const homePos = this.config.positions.homePlate;

    // 先渲染飞行轨迹
    this.renderBallTrajectory(homePos, pos, ballLocation.type);

    // 创建球的起始位置（本垒）
    const ball = this.createSVGElement('circle', {
      cx: homePos.x,
      cy: homePos.y,
      r: ballRadius,
      fill: '#ffffff',
      stroke: '#000000',
      'stroke-width': 1,
      'class': 'ball animated'
    });

    this.layers.ball.appendChild(ball);

    // 动画到目标位置
    setTimeout(() => {
      ball.setAttribute('cx', pos.x);
      ball.setAttribute('cy', pos.y);
    }, 50);

    // 添加类型标签
    if (ballLocation.type) {
      setTimeout(() => {
        const typeLabel = this.createSVGElement('text', {
          x: pos.x,
          y: pos.y - 12,
          'text-anchor': 'middle',
          'font-size': '8',
          fill: '#ffffff',
          'class': 'ball-type fade-in'
        });
        typeLabel.textContent = ballLocation.type === 'flyBall' ? '飞球' :
                                ballLocation.type === 'groundBall' ? '滚地球' : '';
        this.layers.ball.appendChild(typeLabel);
      }, 800);
    }
  }

  /**
   * 渲染球飞行轨迹
   * @param {Object} startPos - 起点坐标
   * @param {Object} endPos - 终点坐标
   * @param {String} ballType - 球的类型
   */
  renderBallTrajectory(startPos, endPos, ballType) {
    let pathD;

    if (ballType === 'flyBall') {
      // 飞球 - 高抛物线
      const controlX = (startPos.x + endPos.x) / 2;
      const controlY = Math.min(startPos.y, endPos.y) - 80;
      pathD = `M ${startPos.x} ${startPos.y} Q ${controlX} ${controlY} ${endPos.x} ${endPos.y}`;
    } else {
      // 滚地球 - 低弧线
      const controlX = (startPos.x + endPos.x) / 2;
      const controlY = (startPos.y + endPos.y) / 2 + 10;
      pathD = `M ${startPos.x} ${startPos.y} Q ${controlX} ${controlY} ${endPos.x} ${endPos.y}`;
    }

    const trajectoryPath = this.createSVGElement('path', {
      d: pathD,
      stroke: '#ffffff',
      'stroke-width': '1.5',
      'stroke-dasharray': '4,2',
      fill: 'none',
      'marker-end': 'url(#ball-arrow)',
      'class': 'ball-trajectory'
    });

    this.layers.ball.appendChild(trajectoryPath);
  }

  /**
   * 接球动画
   */
  animateCatch(position) {
    const pos = this.config.defensePositions[position] || this.config.ballPositions[position];
    if (!pos) return;

    // 创建接球特效圆圈
    const catchEffect = this.createSVGElement('circle', {
      cx: pos.x,
      cy: pos.y,
      r: 5,
      fill: 'none',
      stroke: '#fbbf24',
      'stroke-width': 3,
      opacity: 1,
      'class': 'catch-effect'
    });

    this.layers.ball.appendChild(catchEffect);

    // 扩散动画
    let radius = 5;
    let opacity = 1;
    const interval = setInterval(() => {
      radius += 2;
      opacity -= 0.1;
      catchEffect.setAttribute('r', radius);
      catchEffect.setAttribute('opacity', Math.max(0, opacity));

      if (opacity <= 0) {
        clearInterval(interval);
        catchEffect.remove();
      }
    }, 50);
  }

  /**
   * 清空图层
   */
  clearLayer(layerName) {
    if (this.layers[layerName]) {
      this.layers[layerName].innerHTML = '';
    }
  }

  /**
   * 创建 SVG 元素
   */
  createSVGElement(type, attributes) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', type);
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    return element;
  }

  /**
   * 重置场地
   */
  reset() {
    this.clearLayer('runners');
    this.clearLayer('defense');
    this.clearLayer('ball');
    this.clearLayer('labels');
  }
}

// 如果在浏览器环境中，暴露到 window 对象
if (typeof window !== 'undefined') {
  window.FieldRenderer = FieldRenderer;
}
