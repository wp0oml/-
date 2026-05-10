const apiBase = '';

async function fetchJSON(path) {
  const r = await fetch(`${apiBase}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v);
  });
  for (const c of children) node.append(c);
  return node;
}

async function main() {
  document.getElementById('api-base').textContent = '';

  const stats = await fetchJSON('/api/stats');
  document.getElementById('stats').innerHTML = '';
  document.getElementById('stats').append(
    el('span', { class: 'pill' }, [document.createTextNode(`展览 ${stats.exhibitionCount} 场`)]),
    el('span', { class: 'pill' }, [document.createTextNode(`作品 ${stats.artworkCount} 件`)])
  );

  const exhibitions = await fetchJSON('/api/exhibitions');
  const list = document.getElementById('exhibition-list');
  const artworksRoot = document.getElementById('artworks');

  let selectedId = exhibitions[0]?.id ?? null;

  function renderArtworks(items) {
    artworksRoot.innerHTML = '';
    if (!items.length) {
      artworksRoot.append(el('p', { class: 'empty' }, [document.createTextNode('该展览暂无作品记录。')]));
      return;
    }
    for (const a of items) {
      const card = el('article', { class: 'card' }, [
        el('h3', {}, [document.createTextNode(a.title)]),
        el('dl', {}, [
          el('dt', {}, [document.createTextNode('年份')]),
          el('dd', {}, [document.createTextNode(String(a.year))]),
          el('dt', {}, [document.createTextNode('媒介')]),
          el('dd', {}, [document.createTextNode(a.medium)]),
          el('dt', {}, [document.createTextNode('尺寸(cm)')]),
          el('dd', {}, [document.createTextNode(a.dimensions_cm || '—')]),
          el('dt', {}, [document.createTextNode('馆藏号')]),
          el('dd', {}, [document.createTextNode(a.accession || '—')]),
        ]),
      ]);
      artworksRoot.append(card);
    }
  }

  async function select(id) {
    selectedId = id;
    for (const btn of list.querySelectorAll('button')) {
      btn.classList.toggle('active', Number(btn.dataset.id) === id);
    }
    const items = await fetchJSON(`/api/exhibitions/${id}/artworks`);
    renderArtworks(items);
  }

  for (const ex of exhibitions) {
    const btn = el(
      'button',
      {
        type: 'button',
        'data-id': String(ex.id),
        onclick: () => select(ex.id).catch((err) => console.error(err)),
      },
      [
        document.createTextNode(ex.name),
        el(
          'div',
          { class: 'meta' },
          [
            document.createTextNode(
              `${ex.city} · ${ex.venue} · ${ex.start_date} → ${ex.end_date}` +
                (ex.curator ? ` · 策展 ${ex.curator}` : '')
            ),
          ]
        ),
      ]
    );
    if (ex.id === selectedId) btn.classList.add('active');
    list.append(el('li', {}, [btn]));
  }

  if (selectedId != null) await select(selectedId);
  else renderArtworks([]);
}

main().catch((err) => {
  console.error(err);
  document.getElementById('stats').innerHTML = '';
  document.getElementById('stats').append(
    el('span', { class: 'pill' }, [document.createTextNode('加载失败，请确认服务已启动。')])
  );
});
