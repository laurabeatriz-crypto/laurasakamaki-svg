(function() {

  function formatValue(v) {
    if (v == null || isNaN(v)) return '0';
    if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(1) + ' mi';
    if (Math.abs(v) >= 1e3) return (v / 1e3).toFixed(0) + ' mil';
    return v.toFixed(0);
  }

  function formatPct(num, den) {
    if (!den || den === 0) return '0,00%';
    return ((num / den) * 100).toFixed(2).replace('.', ',') + '%';
  }

  function drawViz(data) {
    const container = document.getElementById('viz-container');
    container.innerHTML = '';

    const bgChoice = (
      data.style &&
      data.style.background_style &&
      data.style.background_style.bg_color_choice &&
      data.style.background_style.bg_color_choice.value
    ) || 'neutral';

    container.className = 'bg-' + bgChoice;

    const rows = data.tables.DEFAULT;
    if (!rows || rows.length === 0) {
      container.innerHTML = '<div style="color:white;font-size:12px;text-align:center;padding:20px">Sem dados</div>';
      return;
    }

    const row = rows[0];
    const dimension = (row.dimension && row.dimension[0]) || '';
    const pago      = parseFloat(row.metric_pago      && row.metric_pago[0])      || 0;
    const recebido  = parseFloat(row.metric_recebido  && row.metric_recebido[0])  || 0;
    const naoPago   = parseFloat(row.metric_nao_pago  && row.metric_nao_pago[0])  || 0;
    const orcamento = parseFloat(row.metric_orcamento && row.metric_orcamento[0]) || 0;
    const maxVal    = Math.max(pago, recebido, naoPago, orcamento, 1);

    // Título
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = dimension;
    container.appendChild(title);

    // Barras
    const barsWrapper = document.createElement('div');
    barsWrapper.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:5px;justify-content:center;';

    [
      { label: 'Pago',      value: pago,      cls: 'pago' },
      { label: 'Recebido',  value: recebido,  cls: 'recebido' },
      { label: 'Não Pago',  value: naoPago,   cls: 'nao-pago' },
      { label: 'Orçamento', value: orcamento, cls: 'orcamento' },
    ].forEach(function(b) {
      const rowEl = document.createElement('div');
      rowEl.className = 'bar-row';

      const track = document.createElement('div');
      track.className = 'bar-track';

      const fill = document.createElement('div');
      fill.className = 'bar-fill ' + b.cls;
      fill.style.width = '0%';
      track.appendChild(fill);

      const val = document.createElement('div');
      val.className = 'bar-value';
      val.textContent = formatValue(b.value);

      rowEl.appendChild(track);
      rowEl.appendChild(val);
      barsWrapper.appendChild(rowEl);

      setTimeout(function() {
        fill.style.width = Math.max(2, (b.value / maxVal) * 100) + '%';
      }, 50);
    });

    container.appendChild(barsWrapper);

    // Eixo X
    const axis = document.createElement('div');
    axis.className = 'axis';
    const step = maxVal / 3;
    [0, step, step * 2, maxVal].forEach(function(v) {
      const s = document.createElement('span');
      s.textContent = formatValue(v);
      axis.appendChild(s);
    });
    container.appendChild(axis);

    // Legenda
    const legend = document.createElement('div');
    legend.className = 'legend';
    [
      { label: 'Pago',      color: '#e74c3c' },
      { label: 'Recebido',  color: '#2ecc71' },
      { label: 'Não Pago',  color: '#95a5a6' },
      { label: 'Orçamento', color: 'rgba(231,76,60,0.5)' },
    ].forEach(function(li) {
      const item = document.createElement('div');
      item.className = 'legend-item';
      const dot = document.createElement('div');
      dot.className = 'legend-dot';
      dot.style.backgroundColor = li.color;
      const lbl = document.createElement('span');
      lbl.textContent = li.label;
      item.appendChild(dot);
      item.appendChild(lbl);
      legend.appendChild(item);
    });
    container.appendChild(legend);

    // Percentuais
    const pctFloat = document.createElement('div');
    pctFloat.className = 'pct-float';
    const p1 = document.createElement('div');
    p1.className = 'percent-item';
    p1.textContent = formatPct(recebido, orcamento);
    const p2 = document.createElement('div');
    p2.className = 'percent-item';
    p2.textContent = formatPct(pago, orcamento);
    pctFloat.appendChild(p1);
    pctFloat.appendChild(p2);
    container.appendChild(pctFloat);
  }

  dscc.subscribeToData(drawViz, { transform: dscc.objectTransform });

})();
