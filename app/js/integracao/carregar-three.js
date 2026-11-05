// Carrega o Three.js (módulo ES, app/vendor/three.module.js) e, em seguida, os scripts do simulador.
// Desde a versão r160, o Three.js não oferece mais o arquivo global three.min.js. Os scripts do projeto continuam
// usando a variável global THREE e compartilham variáveis globais entre si, por isso são executados como scripts
// comuns, um após o outro, na ordem em que aparecem no index.html com type="text/x-depois-do-three".
// Se este arquivo ou o Three.js não carregar, o aviso vermelho de avisos.js indica o arquivo com problema.
import * as THREE from '../../vendor/three.module.js';

window.THREE = THREE;
for (const placeholder of document.querySelectorAll('script[type="text/x-depois-do-three"]')) {
  const script = document.createElement('script');
  script.src = placeholder.getAttribute('src');
  script.async = false; // Mantém a ordem de execução do index.html.
  placeholder.replaceWith(script);
}
