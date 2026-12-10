/* 案例中心渲染脚本 —— 数据来自 window.CASE_DATA */
(function () {
  var D = window.CASE_DATA || {};
  var ORDER = ['c001', 'c002', 'c003'];
  var IDS = ORDER.filter(function (k) { return D[k]; });
  if (!IDS.length) { IDS = Object.keys(D); }

  var cur = IDS[0];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function trendIcon(t) {
    if (!t) return '<span class="trend flat">持平</span>';
    var s = String(t);
    if (s === 'up' || s === 'down' || s === 'flat') {
      if (s === 'up') return '<span class="trend up">上升</span>';
      if (s === 'down') return '<span class="trend down">下降</span>';
      return '<span class="trend flat">持平</span>';
    }
    // 新格式：带方向符号与说明，如 "↓ 低于下限(40)" / "正常"
    if (s.indexOf('↑') === 0) return '<span class="trend up">' + esc(s) + '</span>';
    if (s.indexOf('↓') === 0) return '<span class="trend low">' + esc(s) + '</span>';
    if (s.indexOf('正常') === 0) return '<span class="trend flat">' + esc(s) + '</span>';
    return '<span class="trend flat">' + esc(s) + '</span>';
  }

  function renderTabs() {
    var h = '';
    IDS.forEach(function (id) {
      var c = D[id];
      h += '<button class="tab' + (id === cur ? ' on' : '') + '" data-id="' + id + '">' +
        esc(c.code) + ' · ' + esc(c.title.split('：')[0]) + '</button>';
    });
    document.getElementById('tabs').innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () { cur = b.getAttribute('data-id'); render(); });
    });
  }

  function head(c) {
    var h = '<a class="back" href="#">← 返回案例列表</a>' +
      '<div class="card">' +
      '<h3>' + esc(c.code) + '　' + esc(c.title) + '</h3>' +
      '<div class="sub">' + esc(c.subtitle) + '　|　最后更新 ' + esc(c.updated) + '</div>' +
      '<div class="chips">' +
      '<span class="chip st">' + esc(c.statusLabel) + '</span>' +
      '<span class="chip own">主责：' + esc(c.owner) + '</span>' +
      (c.support || []).map(function (s) { return '<span class="chip">协同：' + esc(s) + '</span>'; }).join('') +
      (c.tags || []).map(function (t) { return '<span class="chip">#' + esc(t) + '</span>'; }).join('') +
      '</div>' +
      '<p style="font-size:.93em;color:#cfc4e4">' + esc(c.summary) + '</p>' +
      '<div class="note" style="margin-bottom:0">' + esc(c.disclaimer) + '</div>' +
      '</div>';
    return h;
  }


  function planBlock(c) {
    var p = c.plan;
    if (!p) return '';
    var h = '<h2 class="sec">当前治疗方案 Current Treatment Plan</h2>' +
      '<div class="plan-box"><div class="pb-h">' + esc(p.title) + '</div>' +
      '<div class="pb-head">' + esc(p.headline) + '</div>' +
      '<div class="pb-why">' + esc(p.why) + '</div>' +
      '<table class="ptab"><thead><tr><th style="width:20%">时间点</th><th style="width:42%">做什么</th><th>说明</th></tr></thead><tbody>';
    (p.steps || []).forEach(function (s) {
      h += '<tr><td class="w t-first" data-label="时间点">' + esc(s.when) + '</td>' +
        '<td data-label="做什么">' + esc(s.what) + '</td>' +
        '<td class="n" data-label="说明">' + esc(s.note) + '</td></tr>';
    });
    h += '</tbody></table>';
    if (p.goal) h += '<div class="pb-goal"><b>目标：</b>' + esc(p.goal) + '</div>';
    if (p.guard && p.guard.length) {
      h += '<ul class="pb-guard">';
      p.guard.forEach(function (g) { h += '<li>' + esc(g) + '</li>'; });
      h += '</ul>';
    }
    if (p.confirm && p.confirm.length) {
      h += '<div class="pb-confirm"><b>待确认：</b>';
      p.confirm.forEach(function (c2, i) {
        h += (i ? '<br>' : '') + '· ' + esc(c2);
      });
      h += '</div>';
    }
    h += '</div>';
    return h;
  }

  function adrBlock(c) {
    var a = c.adr;
    if (!a) return '';
    var h = '<h2 class="sec">' + esc(a.title) + '</h2>' +
      '<div class="sec-t">' + esc(a.note) + '</div>';
    if (a.highlights && a.highlights.length) {
      h += '<div class="adr-hl">';
      a.highlights.forEach(function (x) { h += '<div class="adr-h">' + esc(x) + '</div>'; });
      h += '</div>';
    }
    h += '<div class="card"><table class="mtable adr-t"><thead><tr>' +
      '<th>不良反应条目</th><th>国内说明书</th><th>国外（FDA / EMA / MHRA）</th><th>你要盯什么</th></tr></thead><tbody>';
    (a.rows || []).forEach(function (r) {
      h += '<tr><td class="t-first" data-label="不良反应条目">' + esc(r.item) + '</td>' +
        '<td data-label="国内说明书">' + esc(r.cn) + '</td>' +
        '<td data-label="国外（FDA / EMA / MHRA）">' + esc(r.intl) + '</td>' +
        '<td data-label="你要盯什么" style="color:#c084fc">' + esc(r.watch) + '</td></tr>';
    });
    h += '</tbody></table>';
    h += '<div class="adr-src"><b>来源：</b><ul>';
    (a.sources || []).forEach(function (x) { h += '<li>' + esc(x) + '</li>'; });
    h += '</ul></div></div>';
    return h;
  }

  function plainBlock(c) {
    var p = c.plain;
    if (!p) return '';
    var h = '<h2 class="sec">一句话结论与建议 Plain Takeaway</h2>' +
      '<div class="plain-box"><div class="pb-t">结论</div>' +
      '<div class="pb-c">' + esc(p.conclusion) + '</div>' +
      '<div class="pb-t" style="margin-bottom:6px">怎么办</div><ul class="pb-l">';
    (p.advice || []).forEach(function (a) { h += '<li>' + esc(a) + '</li>'; });
    h += '</ul>';
    if (p.note) h += '<div class="pb-n"><b>判断依据：</b>' + esc(p.note) + '</div>';
    h += '</div>';
    return h;
  }

  function profileBlock(c) {
    var h = '<h2 class="sec">病例档案</h2><div class="card"><table class="ptable">';
    (c.profile || []).forEach(function (p) {
      h += '<tr><td>' + esc(p.k) + '</td><td>' + esc(p.v) + '</td></tr>';
    });
    return h + '</table></div>';
  }

  function gapsBlock(c) {
    if (!c.diagnostic_gaps || !c.diagnostic_gaps.length) return '';
    var h = '<h2 class="sec">诊断盲点排查清单</h2>' +
      '<div class="sec-t">这类案例真正卡住的地方，往往不是没有药，而是漏掉了一个关键前提。</div>';
    c.diagnostic_gaps.forEach(function (g) {
      var st = g.status || '待执行';
      var cls = st === '已完成' ? 'ok' : (st === '进行中' ? 'doing' : 'todo');
      h += '<div class="gap"><div class="it">' + esc(g.item) +
        '　<span class="chip st-' + cls + '" style="font-size:.68em">' + esc(st) + '</span></div>' +
        '<div class="wy">' + esc(g.why) + '</div>' +
        (g.note ? '<div class="wy" style="margin-top:.4em;color:#b9a9d6">↳ ' + esc(g.note) + '</div>' : '') +
        '</div>';
    });
    return h + '</div>';
  }

  function findingsBlock(c) {
    if (!c.findings || !c.findings.length) return '';
    var h = '<h2 class="sec">最新检查解读要点</h2>' +
      '<div class="sec-t">由 AI 辅助生成的指标解读草稿，供与主治医师核对使用，不构成诊疗结论。</div>';
    c.findings.forEach(function (f) {
      h += '<div class="gap"><div class="it">' + esc(f.title) +
        '　<span class="chip st-doing" style="font-size:.68em">' + esc(f.level) + '</span></div>' +
        '<div class="wy">' + esc(f.text) + '</div></div>';
    });
    return h + '</div>';
  }

  function metricsBlock(c) {
    var h = '<h2 class="sec">跟踪指标体系</h2><div class="sec-t">基线 = 起点；当前 = 最近一次；目标 = 想去哪；频次 = 多久看一次。空白处就是需要补的数据。</div>';
    (c.metric_groups || []).forEach(function (g) {
      h += '<div class="card"><h3 style="font-size:1em">' + esc(g.name) + '</h3>' +
        '<div class="sub">' + esc(g.note || '') + '</div>' +
        (g.plain ? '<div class="plain-grp"><div class="pg-c"><span class="pg-k">结论：</span>' +
          esc(g.plain.conclusion) + '</div><div class="pg-a"><span class="pg-k">建议：</span>' +
          esc(g.plain.advice) + '</div></div>' : '') +
        '<table class="mtable"><thead><tr><th>指标</th><th>基线</th><th>当前</th><th>目标</th><th>频次</th><th>趋势</th></tr></thead><tbody>';
      (g.metrics || []).forEach(function (m) {
        h += '<tr><td class="t-first" data-label="指标">' + (m.star ? '<span class="star">★</span> ' : '') + esc(m.name) +
          (m.unit && m.unit !== '—' ? ' <span style="color:#7d6f96;font-size:.85em">' + esc(m.unit) + '</span>' : '') + '</td>' +
          '<td data-label="基线">' + esc(m.baseline) + '</td><td data-label="当前">' + esc(m.current) + '</td>' +
          '<td data-label="目标" style="color:#c084fc">' + esc(m.target) + '</td>' +
          '<td data-label="频次" style="color:#a99cc4">' + esc(m.freq) + '</td>' +
          '<td data-label="趋势">' + trendIcon(m.trend) + '</td></tr>';
      });
      h += '</tbody></table></div>';
    });
    return h;
  }


  function compareBlock(c) {
    if (!c.compare || !c.compare.length) return '';
    var dirCls = { better: 'better', worse: 'worse', new: 'new', stable: 'stable', first: 'new' };
    var dirTxt = { better: '好转', worse: '走弱', new: '新增', stable: '平稳', first: '首测' };
    var h = '<h2 class="sec">指标对比（上次 vs 本次） Indicator Comparison</h2>' +
      '<div class="sec-t">' + esc(c.compare_note || '') + '</div>' +
      '<div class="card"><table class="mtable"><thead><tr><th>指标</th><th>11-15/16</th><th>11-26</th><th>11-28</th><th>12-08</th><th>变化与判读</th></tr></thead><tbody>';
    c.compare.forEach(function (r) {
      h += '<tr><td class="t-first" data-label="指标">' + esc(r.name) +
        (r.unit ? ' <span style="color:#7d6f96;font-size:.85em">' + esc(r.unit) + '</span>' : '') + '</td>' +
        '<td data-label="上次">' + esc(r.prev) + '</td>' +
        '<td data-label="本次">' + esc(r.cur) + '</td>' +
        '<td data-label="复查">' + esc(r.re || '—') + '</td>' +
        '<td data-label="12-08">' + esc(r.d08 || '—') + '</td>' +
        '<td data-label="变化"><span class="cmp ' + (dirCls[r.dir] || 'stable') + '">' + (dirTxt[r.dir] || '平稳') + '</span> ' +
        '<span style="color:#a99cc4">' + esc(r.read) + '</span></td></tr>';
    });
    return h + '</tbody></table></div>';
  }


  function fmtD(d) {
    return d; /* 完整日期 YYYY-MM-DD，最不易误读 */
  }

  function chartSVG(sr) {
    var pts = sr.points, W = 320, H = 160, PL = 14, PR = 14, PT = 22, PB = 30;
    var vals = pts.map(function (p) { return p.v; });
    if (sr.ref) { vals.push(sr.ref[0], sr.ref[1]); }
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var pad = (mx - mn) * 0.3;
    if (!(pad > 0)) { pad = Math.abs(mx) * 0.3 || 1; }
    mn -= pad; mx += pad;
    function X(i) { return pts.length === 1 ? (W - PL - PR) / 2 + PL : PL + i * (W - PL - PR) / (pts.length - 1); }
    function Y(v) { return PT + (mx - v) * (H - PT - PB) / (mx - mn); }
    var g = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(sr.name) + '">';
    if (sr.ref) {
      var y1 = Y(sr.ref[1]), y2 = Y(sr.ref[0]);
      g += '<rect x="' + PL + '" y="' + y1 + '" width="' + (W - PL - PR) + '" height="' + Math.max(2, y2 - y1) + '" fill="rgba(52,211,153,.12)"/>';
      g += '<line x1="' + PL + '" y1="' + y1 + '" x2="' + (W - PR) + '" y2="' + y1 + '" stroke="rgba(52,211,153,.45)" stroke-dasharray="3 3"/>';
      g += '<line x1="' + PL + '" y1="' + y2 + '" x2="' + (W - PR) + '" y2="' + y2 + '" stroke="rgba(52,211,153,.45)" stroke-dasharray="3 3"/>';
      g += '<text x="' + (W - PR) + '" y="' + (y1 - 4) + '" text-anchor="end" font-size="9.5" fill="#5eead4">参考区间 ' + sr.ref[0] + '~' + sr.ref[1] + '</text>';
    }
    if (pts.length > 1) {
      var d = '';
      pts.forEach(function (p, i) { d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1) + ' '; });
      g += '<path d="' + d + '" fill="none" stroke="#c084fc" stroke-width="2.5"/>';
    }
    pts.forEach(function (p, i) {
      var col = '#34d399';
      if (sr.ref) { if (p.v < sr.ref[0]) col = '#fbbf24'; else if (p.v > sr.ref[1]) col = '#f87171'; }
      g += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="5.5" fill="' + col + '" stroke="#0b0714" stroke-width="2"/>';
      g += '<text x="' + X(i).toFixed(1) + '" y="' + (Y(p.v) - 11).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">' + p.v + '</text>';
      var anch = pts.length === 1 ? 'middle' : (i === 0 ? 'start' : 'end');
      g += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="' + anch + '" font-size="9.5" fill="#a99cc4">' + esc(fmtD(p.d)) + '</text>';
    });
    return g + '</svg>';
  }

  function deltaChip(sr) {
    if (!sr.points || sr.points.length < 2) return '';
    var a = sr.points[0].v, b = sr.points[sr.points.length - 1].v;
    var d = +(b - a).toFixed(2);
    if (d === 0) return '<span class="delta flat">→ 持平</span>';
    var ok = sr.good === 'down' ? d < 0 : d > 0;
    return '<span class="delta ' + (ok ? 'ok' : 'warn') + '">' + (d > 0 ? '↑ +' : '↓ ') + Math.abs(d) + '</span>';
  }

  function trendsBlock(c) {
    if (!c.series || !c.series.length) return '';
    var GROUPS = [
      ['better', '好转 —— 正在向参考区间回落或已回带'],
      ['worse', '走弱 —— 低于参考区间且仍在下行'],
      ['stable', '平稳 —— 区间内或无炎症反弹'],
      ['background', '长期背景异常 —— 2017 年即存在'],
      ['watch', '关键阳性 / 单次测定 —— 等复查连线']
    ];
    var h = '<h2 class="sec">趋势图与对比 Trends & Comparison</h2>' +
      '<div class="sec-t">' + esc(c.series_legend || c.series_note || '') + '</div>';
    GROUPS.forEach(function (gp) {
      var list = c.series.filter(function (sr) { return (sr.story || 'stable') === gp[0]; });
      if (!list.length) return;
      h += '<h3 class="story-h st-' + gp[0] + '">' + gp[1] + '（' + list.length + '）</h3><div class="charts">';
      list.forEach(function (sr) {
        h += '<div class="chart"><div class="ch-t">' + esc(sr.name) +
          (sr.unit ? ' <span>' + esc(sr.unit) + '</span>' : '') + deltaChip(sr) + '</div>' +
          '<div class="ch-say">' + esc(sr.say || '') + '</div>' + chartSVG(sr) +
          (sr.note ? '<div class="ch-n">' + esc(sr.note) + '</div>' : '') + '</div>';
      });
      h += '</div>';
    });
    var rows = c.series.filter(function (sr) { return sr.points.length >= 2 && sr.good !== 'mid'; });
    if (rows.length) {
      h += '<h3 class="story-h st-bars">上次 vs 本次（灰条 = 上次；绿 = 向好、琥珀 = 向坏；条长按数值比例）</h3><div class="bars">';
      rows.forEach(function (sr) {
        var a = sr.points[0], b = sr.points[sr.points.length - 1];
        var mx = Math.max(Math.abs(a.v), Math.abs(b.v)) || 1;
        var better = sr.good === 'down' ? b.v < a.v : b.v > a.v;
        h += '<div class="brow"><div class="bn">' + esc(sr.name) + '</div>' +
          '<div class="bl"><span class="bv">' + a.v + '</span><i class="bar prev" style="width:' + (Math.abs(a.v) / mx * 100).toFixed(1) + '%"></i>' +
          '<span class="bd">' + esc(fmtD(a.d)) + '</span></div>' +
          '<div class="bl"><span class="bv ' + (better ? 'ok' : 'warn') + '">' + b.v + '</span><i class="bar ' + (better ? 'ok' : 'warn') + '" style="width:' + (Math.abs(b.v) / mx * 100).toFixed(1) + '%"></i>' +
          '<span class="bd">' + esc(fmtD(b.d)) + '</span></div></div>';
      });
      h += '</div>';
    }
    return h;
  }

  function pathwayBlock(c) {
    var h = '';
    if (c.pathway && c.pathway.length) {
      h += '<h2 class="sec">治疗与干预阶梯</h2><div class="sec-t">按顺序推进，每一步都有明确的触发条件和责任人。</div><div class="card">';
      c.pathway.forEach(function (s) {
        h += '<div class="stage"><div class="num">' + esc(s.stage) + '</div><div class="body">' +
          '<div class="pl">' + esc(s.plan) + '</div>' +
          '<div class="tr">触发条件：' + esc(s.trigger) + '</div>' +
          '<div class="ow">责任方：' + esc(s.owner) + '</div></div></div>';
      });
      h += '</div>';
    }
    if (c.timeline && c.timeline.length) {
      h += '<h2 class="sec">病程时间轴</h2><div class="card"><div class="tl">';
      c.timeline.forEach(function (t) {
        var lv = t.level || '事实';
        var lvc = lv === '事实' ? 'st-ok' : (lv === '判断' ? 'st-doing' : 'st-todo');
        h += '<div class="tl-item"><div class="tl-date">' + esc(t.date) + '</div>' +
          '<div class="tl-title">' + esc(t.title) +
          '　<span class="chip ' + lvc + '" style="font-size:.68em">' + esc(lv) + '</span></div>' +
          '<div class="tl-detail">' + esc(t.detail) + '</div></div>';
      });
      h += '</div></div>';
    }
    if (c.followup && c.followup.length) {
      h += '<h2 class="sec">随访节奏</h2><div class="card"><table class="fu">' +
        '<thead><tr><th>项目</th><th>频次</th><th>说明</th></tr></thead><tbody>';
      c.followup.forEach(function (f) {
        h += '<tr><td class="t-first" data-label="项目">' + esc(f.item) + '</td>' +
          '<td data-label="频次">' + esc(f.freq) + '</td>' +
          '<td data-label="说明">' + esc(f.note) + '</td></tr>';
      });
      h += '</tbody></table></div>';
    }
    if (c.ai_role && c.ai_role.length) {
      h += '<h2 class="sec">AI 在本案例中的分工</h2><div class="card"><div class="ai">';
      c.ai_role.forEach(function (a) {
        h += '<div class="ai-i"><div class="h">' + esc(a.item) + '</div><div class="d">' + esc(a.detail) + '</div></div>';
      });
      h += '</div></div>';
    }
    if (c.notes) {
      h += '<div class="note">' + esc(c.notes) + '</div>';
    }
    return h;
  }

  function pendingBlock(c) {
    if (!c.pending_checks || !c.pending_checks.length) return '';
    var h = '<h2 class="sec">待核实清单 Pending Checks</h2>' +
      '<div class="sec-t">还没拿到证据的事。拿到证据即可逐项关闭——先关掉影响最大的那几项。</div>' +
      '<div class="card"><table class="mtable"><thead><tr><th>状态</th><th>待核实事项</th><th>为什么关键</th><th>怎么拿到</th></tr></thead><tbody>';
    c.pending_checks.forEach(function (p) {
      var st = p.status || '待核实';
      var cls = st === '已关闭' ? 'ok' : (st === '进行中' ? 'doing' : 'todo');
      h += '<tr><td class="t-first" data-label="状态"><span class="chip st-' + cls + '" style="font-size:.68em">' + esc(st) + '</span>' +
        (p.status_note ? '<div style="color:#b9a9d6;font-size:.85em;margin-top:.3em">' + esc(p.status_note) + '</div>' : '') + '</td>' +
        '<td data-label="待核实事项">' + esc(p.item) + '</td><td data-label="为什么关键">' + esc(p.why) + '</td>' +
        '<td data-label="怎么拿到" style="color:#a99cc4">' + esc(p.how) + '</td></tr>';
    });
    h += '</tbody></table></div>';
    return h;
  }

  function nextBlock(c) {
    if (!c.next_steps || !c.next_steps.length) return '';
    var h = '<h2 class="sec">下一步 Next Steps</h2>' +
      '<div class="card"><table class="mtable"><thead><tr><th>序</th><th>动作</th><th>说明</th></tr></thead><tbody>';
    c.next_steps.forEach(function (s) {
      h += '<tr><td class="t-first" data-label="序">' + esc(s.step) + '</td>' +
        '<td data-label="动作">' + esc(s.action) + '</td>' +
        '<td data-label="说明" style="color:#a99cc4">' + esc(s.note) + '</td></tr>';
    });
    h += '</tbody></table></div>';
    return h;
  }

  function batchLinksBlock(c) {
    var list = (c.docs || []).filter(function (d) {
      return d && d.file && d.file.indexOf('analysis/') === 0;
    });
    if (!list.length) return '';
    var h = '<div class="batch-links">' +
      '<div class="bl-t">批次详解报告 Batch Detail Reports</div>' +
      '<div class="bl-n">每来一批新的化验结果，就在这里挂一份详解报告：逐项写清数值与来源、可能原因、待核实项，以及须由主治医师决定的处理方向。</div>';
    list.forEach(function (d) {
      h += '<a class="bl-a" href="' + esc(d.file) + '">' +
        '<span class="bl-name">' + esc(d.name) + '</span>' +
        (d.note ? '<span class="bl-note">' + esc(d.note) + '</span>' : '') +
        '</a>';
    });
    return h + '</div>';
  }

  function docsBlock(c) {
    if (!c.docs || !c.docs.length) return '';
    var h = '<h2 class="sec">配套文档 Documents</h2><div class="card">';
    c.docs.forEach(function (d) {
      h += '<div class="gap"><div class="it"><a href="' + esc(d.file) + '" style="color:#c084fc">' + esc(d.name) + '</a></div>' +
        '<div class="wy">' + esc(d.note) + '</div></div>';
    });
    h += '</div>';
    return h;
  }

  function reportsBlock(c) {
    if (!c.reports || !c.reports.length) return '';
    var h = '<h2 class="sec">报告原件（已脱敏） Report Scans</h2>' +
      '<div class="sec-t">按日期归档的化验单截图；发布图仅保留「报告时间 + 结果表格」两块区域，标识区（姓名/登记号/科室/医生/标本号/年龄）不进入图片。点击可看大图。</div>' +
      '<div class="reps">';
    c.reports.forEach(function (r) {
      h += '<figure class="rep"><a href="' + esc(r.file) + '" target="_blank" rel="noopener">' +
        '<img src="' + esc(r.file) + '" alt="' + esc(r.title) + '" loading="lazy"></a>' +
        '<figcaption><b>' + esc(r.date) + '</b>　' + esc(r.title) +
        '<span>' + esc(r.note) + '</span></figcaption></figure>';
    });
    return h + '</div>';
  }

  function stats() {
    var m = 0, g = 0, dates = [];
    var pend = 0, nodes = 0;
    IDS.forEach(function (id) {
      var c = D[id];
      (c.metric_groups || []).forEach(function (grp) { m += (grp.metrics || []).length; });
      g += (c.diagnostic_gaps || []).length;
      pend += (c.pending_checks || []).length;
      nodes += (c.timeline || []).length;
      dates.push(c.updated);
    });
    document.getElementById('m-cases').textContent = IDS.length;
    document.getElementById('m-metrics').textContent = m;
    document.getElementById('m-gaps').textContent = g;
    var el = document.getElementById('m-pending');
    if (el) el.textContent = pend;
    var el2 = document.getElementById('m-nodes');
    if (el2) el2.textContent = nodes;
    document.getElementById('f-date').textContent = dates.sort().reverse()[0] || '-';
  }

  function render() {
    var c = D[cur];
    var v = document.getElementById('view');
    if (!c) { v.innerHTML = '<div class="card">暂无数据</div>'; return; }
    v.innerHTML = head(c) + batchLinksBlock(c) + planBlock(c) + plainBlock(c) + profileBlock(c) + adrBlock(c) + findingsBlock(c) + gapsBlock(c) + metricsBlock(c) + compareBlock(c) + trendsBlock(c) + pathwayBlock(c) +
      pendingBlock(c) + nextBlock(c) + docsBlock(c) + reportsBlock(c);
    renderTabs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  stats();
  render();
})();
