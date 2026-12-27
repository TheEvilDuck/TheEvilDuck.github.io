// Ссылки на вкладки и отдельные разборы работают и при открытии страницы с диска.
const tabList = document.querySelector('.project-tabs');
const tabs = Array.from(tabList.querySelectorAll('a'));
const panels = tabs.map(tab => document.querySelector(tab.hash));
const pausedByTab = new WeakSet();

function selectPanel(active) {
  panels.forEach((panel, index) => {
    panel.hidden = panel !== active;
    panel.querySelectorAll('details[open] video').forEach(video => {
      if (panel.hidden && !video.paused) {
        pausedByTab.add(video);
        video.pause();
      } else if (!panel.hidden && pausedByTab.delete(video)) {
        video.play().catch(() => {});
      }
    });
    tabs[index].setAttribute('aria-selected', String(panel === active));
    tabs[index].tabIndex = panel === active ? 0 : -1;
  });
}

tabList.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
      ' ': index
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].click();
  });
});

// Сохраняем фокус на вкладке при переключении с клавиатуры.
for (const tab of tabs) {
  document.querySelectorAll('a[href="' + tab.hash + '"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectPanel(document.querySelector(tab.hash));
      if (location.hash !== tab.hash) history.pushState(null, "", tab.hash);
      if (link !== tab) tabList.scrollIntoView();
      tab.focus({preventScroll: true});
    });
  });
}

function restoreSection() {
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest('.topics');
  if (!section && location.hash) return;
  selectPanel(section || panels[0]);
  const topic = target?.closest('details');
  if (topic) {
    topic.open = true;
    topic.scrollIntoView();
  }
}

selectPanel(panels[0]);
restoreSection();
window.addEventListener('hashchange', restoreSection);

document.querySelectorAll('.topics details').forEach(topic => {
  const videos = topic.querySelectorAll('video');
  if (!videos.length) return;
  function syncTopicVideos() {
    videos.forEach(video => {
      if (topic.open && !topic.closest('[hidden]')) video.play().catch(() => {});
      else video.pause();
    });
  }
  topic.addEventListener('toggle', syncTopicVideos);
  syncTopicVideos();
});

const reel = document.querySelector('.reel .screen');
if (reel) {
  const button = reel.querySelector('#play');
  const player = reel.querySelector('video');
  if (button && player) {
    const showControls = () => {
      button.hidden = true;
      player.controls = true;
    };
    button.addEventListener('click', () => player.play().catch(showControls));
    player.addEventListener('play', showControls);
    player.addEventListener('ended', () => {
      player.controls = false;
      button.hidden = false;
      player.load();
    });
  }
}
