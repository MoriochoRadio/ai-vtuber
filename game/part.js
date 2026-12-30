// 같은 코드를 페이지, 웹 워커, Node에서 함께 쓰게 하는 이음매
(function (root) {
  const parts = []; root.TD = root.TD || {};
  root.TD_PART = def => { parts.push('(' + def + ')(self);'); def(root); };
  root.TD.workerSource = () => 'self.TD={};self.TD_PART=f=>f(self);self.TD_WASM=' + JSON.stringify(root.TD_WASM) + ';\n' + parts.join('\n');
})(typeof globalThis !== 'undefined' ? globalThis : self);
