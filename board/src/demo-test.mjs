import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({offline:true,viewport:{width:1440,height:910}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL('../index.html').href+'#demo')
for(const state of ['working','blocked','tired','done']){
const selector=state==='done'?'.product':'.person small'
await page.locator(selector).filter({hasText:state==='done'?'Product ready':state}).first().waitFor({timeout:42000})
await page.locator('#stage').screenshot({path:'shots/demo-'+state+'.png'})
}
await page.waitForFunction(()=>document.getElementById('phase').textContent==='delivered')
assert.equal(await page.locator('#gems').innerText(),'5 / 5')
assert.deepEqual(errors,[])
console.log('Full demo passed')
}finally{await browser.close()}
