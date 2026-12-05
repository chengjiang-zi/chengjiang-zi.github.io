(() => {
  const status = document.querySelector("#status");
  if (!status) return;
  const links = document.createElement("aside");
  links.style.cssText = "position:fixed;bottom:max(14px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;z-index:10;font:16px system-ui;color:#fff;background:#312b26;padding:10px";
  links.innerHTML = '启动较慢？可在系统浏览器打开，或 <a style="color:#ffdf87" href="../hall/naiqi-2.0.apk?v=2.1" download="奶棋-2.1.apk">下载原版安卓版</a>';
  function update() {
    links.hidden = !status.isConnected || getComputedStyle(status).display === "none" || getComputedStyle(status).visibility === "hidden";
  }
  function show() {
    if (!links.isConnected) document.body.appendChild(links);
    update();
  }
  setTimeout(show, 8000);
  new MutationObserver(() => {
    if (!status.isConnected) { links.remove(); return; }
    if (document.querySelector("#status-notice")?.textContent.trim()) show();
    else if (links.isConnected) update();
  }).observe(document.body, {attributeFilter:["style"], childList:true, subtree:true});
})();
