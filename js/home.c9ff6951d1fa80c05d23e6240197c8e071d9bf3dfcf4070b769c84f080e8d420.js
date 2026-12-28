// Keep the copyright year and the end of the job bars current.
{
  const today = new Date();
  document.getElementById('year').textContent = today.getFullYear();
  document.querySelector('.jobs').style.setProperty('--now', (today.getFullYear() - 2015) * 12 + today.getMonth() + 1);
}

// The three-week example plays by itself, one scene at a time. After two rounds it stops on Live.
{
  const example = document.getElementById('example');
  const tabs = [...example.querySelectorAll('.weeks li')];
  const scenes = [...example.querySelectorAll('.scene')];
  const caption = example.querySelector('.caption p');
  const button = example.querySelector('.pause');
  const icon = button.querySelector('path');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const times = [4600, 5000, 7000];
  const PAUSE = icon.getAttribute('d');
  const PLAY = 'M4 2l10 6l-10 6z';
  const AGAIN = 'M8 2a6 6 0 1 0 6 6h-2.2A3.8 3.8 0 1 1 8 4.200V7l4.500-3.900L8-.8z';
  let week = 2, timer, ends, left, rounds, paused = false, done = false;

  const show = (n) => {
    week = n;
    tabs.forEach((tab, i) => tab.classList.toggle('now', i === n));
    scenes.forEach((scene, i) => { scene.hidden = i !== n; });
    caption.textContent = scenes[n].dataset.caption;
  };
  const wait = (ms) => {
    clearTimeout(timer);
    ends = Date.now() + ms;
    timer = setTimeout(() => {
      if (week === 2 && --rounds === 0) { finish(); return; }
      show((week + 1) % 3);
      wait(times[week]);
    }, ms);
  };
  const setPaused = (value) => {
    paused = value;
    example.classList.toggle('paused', paused);
    icon.setAttribute('d', paused ? PLAY : PAUSE);
    button.setAttribute('aria-label', paused ? 'Play the example' : 'Pause the example');
  };
  const finish = () => {
    done = true;
    icon.setAttribute('d', AGAIN);
    button.setAttribute('aria-label', 'Play the example again');
  };
  const play = (count) => {
    done = false;
    rounds = count;
    setPaused(false);
    show(0);
    wait(times[0]);
  };
  button.addEventListener('click', () => {
    if (done) {
      play(1);
    } else if (paused) {
      setPaused(false);
      wait(left);
    } else {
      clearTimeout(timer);
      left = Math.max(300, ends - Date.now());
      setPaused(true);
    }
  });

  // With animations turned off on the visitor's device, stay on the finished site.
  const start = () => {
    clearTimeout(timer);
    button.hidden = calm.matches;
    if (calm.matches) { setPaused(false); show(2); return; }
    play(2);
    // When the page opens, the sketch is already mostly drawn, so nobody lands on a blank sheet.
    scenes[0].getAnimations({ subtree: true }).forEach((part) => { part.currentTime = 2100; });
  };
  calm.addEventListener('change', start);
  start();
}

// The message form, once it has an address to send to.
{
  const form = document.getElementById('form');
  if (form.getAttribute('action')) {
    const { email, message } = form.elements;
    const send = form.querySelector('button');
    const failed = document.getElementById('send-problem');
    document.getElementById('linkedin').hidden = true;
    document.getElementById('brief').hidden = true;
    document.getElementById('elsewhere').hidden = false;
    document.getElementById('reply').hidden = false;

    const check = (field, ok, text) => {
      document.getElementById(field.id + '-problem').textContent = ok ? '' : text;
      field.setAttribute('aria-invalid', String(!ok));
      return ok;
    };
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const goodEmail = check(email, /^\S+@\S+\.\S+$/.test(email.value.trim()), 'Enter an email address so I can write back.');
      const goodMessage = check(message, message.value.trim() !== '', 'Add a line or two about what you need.');
      if (!goodEmail || !goodMessage) { (goodEmail ? message : email).focus(); return; }

      send.disabled = true;
      send.textContent = 'Sending';
      failed.hidden = true;
      try {
        const reply = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!reply.ok) throw new Error(reply.status);
        const title = document.createElement('h3');
        const line = document.createElement('p');
        title.textContent = 'Message sent.';
        line.textContent = `I'll write back to ${email.value.trim()}.`;
        document.getElementById('sent').append(title, line);
        form.hidden = true;
      } catch {
        failed.hidden = false;
      }
      send.disabled = false;
      send.textContent = 'Send message';
    });
  }
}
