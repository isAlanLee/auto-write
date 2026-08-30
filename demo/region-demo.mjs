// Fictional records only. Exercise website-owned visible labels and hidden codes.
const region=document.createElement('section');region.className='card';
region.innerHTML=`<h2>地区树弹窗示例</h2><p>先启动助手，展开“出生地 / 籍贯：地区弹窗”。数据均为虚构，选择后由演示网页回填名称和编号。</p><div class="field-row"><label for="demo-birthplace">出生地</label><input id="demo-birthplace" readonly><input id="demo-birth-code" type="hidden"><button type="button">选择</button></div><div class="field-row"><label for="demo-nativeplace">籍贯地</label><input id="demo-nativeplace" readonly><input id="demo-native-code" type="hidden"><button type="button">选择</button></div><p id="region-code-status">地区联动：尚未选择</p><div id="region-dialog" role="dialog" aria-label="地区信息" hidden style="position:fixed;right:20px;top:30px;width:340px;max-height:75vh;overflow:auto;background:white;padding:20px;box-shadow:0 0 0 200vmax #0003;z-index:5000"><h3>地区信息</h3><label for="region-search">关键词</label><input id="region-search"><button type="button" id="region-search-button">搜索地区</button><ul class="tree"><li><div class="tree-node"><span class="tree-hit tree-collapsed" role="button" aria-label="展开示例省">＋</span><span class="tree-title">示例省</span></div><ul hidden><li><div class="tree-node"><span class="tree-hit tree-collapsed" role="button" aria-label="展开演示市">＋</span><span class="tree-title">演示市</span></div><ul hidden><li><div class="tree-node"><span class="tree-title" data-demo-code="fixture-01">测试区</span></div></li></ul></li><li><div class="tree-node"><span class="tree-hit tree-collapsed" role="button" aria-label="展开另一市">＋</span><span class="tree-title">另一市</span></div><ul hidden><li><div class="tree-node"><span class="tree-title" data-demo-code="fixture-02">测试区</span></div></li></ul></li></ul></li></ul><button type="button" id="close-region">关闭地区弹窗</button></div>`;
document.getElementById('application-form').before(region);
const popup=region.querySelector('#region-dialog');let active=null;
for(const row of region.querySelectorAll('.field-row'))row.querySelector('button').onclick=()=>{active=row;popup.hidden=false;};
for(const toggle of region.querySelectorAll('.tree-hit'))toggle.onclick=()=>{toggle.classList.replace('tree-collapsed','tree-expanded');toggle.textContent='－';toggle.parentElement.nextElementSibling.hidden=false;};
for(const leaf of region.querySelectorAll('[data-demo-code]'))leaf.onclick=()=>{
  if(!active)return;
  active.querySelector('input:not([type="hidden"])').value=leaf.textContent;
  active.querySelector('input[type="hidden"]').value=leaf.dataset.demoCode;
  region.querySelector('#region-code-status').textContent=`地区联动：${active.querySelector('label').textContent} / ${leaf.textContent} / ${leaf.dataset.demoCode}`;popup.hidden=true;
};
region.querySelector('#region-search-button').onclick=()=>{for(const t of region.querySelectorAll('.tree-hit'))if(t.classList.contains('tree-collapsed'))t.click();};
region.querySelector('#close-region').onclick=()=>popup.hidden=true;
