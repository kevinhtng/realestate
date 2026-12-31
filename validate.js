/* Checks every form box and explains what is allowed */
(function () {
  const rules = {
    name: [/^[\p{L}\p{M} ]+$/u, 'Use letters and spaces only. Numbers and symbols like ; : - ( ) are not allowed.'],
    email: [/^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/, 'Enter an email like name@example.com. Only letters, numbers and . _ + - @ are allowed.'],
    phone: [/^\d{10}$/, 'Enter 10 digits only, like 8325253584. No spaces, dashes or parentheses.'],
    current_brokerage: [/^[\p{L}\p{M}\p{N} ]+$/u, 'Use letters, numbers and spaces only. Symbols are not allowed.']
  };

  document.querySelectorAll('form').forEach(form => {
    form.noValidate = true;
    const boxes = [...form.querySelectorAll('input')].filter(i => rules[i.name]);

    boxes.forEach(box => {
      const msg = document.createElement('small');
      msg.id = box.name + '-error';
      msg.setAttribute('role', 'alert');
      msg.style.cssText = 'display:block;margin-top:.5rem;color:#ff8a8a';
      box.after(msg);
      box.setAttribute('aria-describedby', msg.id);
      box.addEventListener('input', () => check(box));
    });

    function check(box) {
      const value = box.value.trim();
      const [pattern, help] = rules[box.name];
      let error = '';
      if (!value) error = box.required ? 'Please fill in this box.' : '';
      else if (!pattern.test(value)) error = help;
      document.getElementById(box.name + '-error').textContent = error;
      box.setAttribute('aria-invalid', error ? 'true' : 'false');
      return !error;
    }

    const button = form.querySelector('[type="submit"]');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.style.cssText = 'margin-top:1rem;text-align:center';
    button.after(status);

    /* Coming back with the Back button: start with a clean form */
    window.addEventListener('pageshow', e => {
      if (!e.persisted) return;
      form.reset();
      button.disabled = false;
      status.textContent = '';
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = boxes.filter(box => !check(box));
      if (bad.length) {
        status.textContent = 'Not sent. Please fix the message shown in red above.';
        bad[0].focus();
        return;
      }
      button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = 'Thank you! Your message was sent. I will be in touch.';
        button.disabled = false;
      } catch (err) {
        form.submit(); /* fall back to Formspree's own page */
      }
    });
  });
})();
