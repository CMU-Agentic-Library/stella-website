// One benchmark overview. Method deep links still open the requested stage.
class StellaMethod extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const shadow = this.attachShadow({mode:'open'});
    shadow.innerHTML = `
      <style>
        :host{display:block;margin:16px auto 22px;min-width:0;scroll-margin-top:78px}
        [hidden]{display:none!important}
      </style>
      <stella-flow data-assets="${this.dataset.assets}"></stella-flow>
      <slot hidden></slot>`;
    const flow = shadow.querySelector('stella-flow');
    const panels = shadow.querySelector('slot');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    function sync() {
      flow.setBlocked(!visible || flow.hidden || document.hidden ||
        document.body.matches('.paused,.replaying') || !!document.querySelector('dialog[open]'));
    }
    const restore = () => {
      const key = location.hash.startsWith('#figure-') ?
        location.hash.slice(8) : new URLSearchParams(location.search).get('panel');
      const detail = this.hasAttribute('steps') &&
        [...this.querySelectorAll('[data-panel]')].some(button=>button.dataset.panel===key);
      flow.hidden = detail;
      panels.hidden = !detail;
      sync();
    };
    if (this.hasAttribute('steps')) window.addEventListener('hashchange',restore);
    if (still.matches) flow.pause();
    still.addEventListener('change',()=>{if(still.matches) flow.pause();});
    restore();
    new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      sync();
    }).observe(flow);
    const watch = new MutationObserver(sync);
    watch.observe(document.body,{attributes:true,attributeFilter:['class']});
    document.querySelectorAll('dialog').forEach(d=>watch.observe(d,{attributes:true,attributeFilter:['open']}));
    document.addEventListener('visibilitychange',sync);
  }
}
customElements.define('stella-method',StellaMethod);
