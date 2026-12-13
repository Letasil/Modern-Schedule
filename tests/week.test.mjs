import {test} from "node:test";
import assert from "node:assert/strict";
import {minutes,clock,changeDay,dragRange} from "../custom_components/modern_schedule/frontend/week.js";
test("Berührende Blöcke, Überlappung und Mitternacht",()=>{
  const existing=[{from:"04:00:00",to:"08:00:00",data:{fremd:"behalten"}}];
  assert.equal(minutes("24:00:00"),1440);
  assert.equal(clock(1440),"24:00");
  assert.throws(()=>changeDay(existing,-1,{from:"07:59",to:"09:00"}));
  assert.throws(()=>changeDay(existing,-1,{from:"23:00",to:"01:00"}));
  assert.deepEqual(changeDay(existing,-1,{from:"08:00",to:"24:00"})[0],existing[0]);
  assert.deepEqual(changeDay(existing,0,null),[]);
});
test("Ziehen, beide Kanten, Tagesgrenzen und Rückwärtsziehen",()=>{
  assert.deepEqual(dragRange("move",60,120,90,0),[0,60]);
  assert.deepEqual(dragRange("move",60,120,90,1440),[1380,1440]);
  assert.deepEqual(dragRange("start",60,120,60,130),[105,120]);
  assert.deepEqual(dragRange("end",60,120,120,0),[60,75]);
  assert.deepEqual(dragRange("new",0,0,180,60),[60,180]);
  assert.deepEqual(dragRange("new",0,0,1440,1440),[1425,1440]);
});
