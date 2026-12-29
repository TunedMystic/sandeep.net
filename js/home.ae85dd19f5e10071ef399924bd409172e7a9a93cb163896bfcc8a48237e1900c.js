// Keep the copyright year and the end of the job bars current.
{
  const today = new Date();
  document.getElementById('year').textContent = today.getFullYear();
  document.querySelector('.jobs').style.setProperty('--now', (today.getFullYear() - 2015) * 12 + today.getMonth() + 1);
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
