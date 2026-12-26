import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherAt} from '../dist/weather.js';
import {weatherPresentation} from '../dist/weather-presentation.js';

test('weather display covers all generated climate states',()=>{
  for(const climate of ['temperate','cold','arid']){
    for(let phase=0;phase<120;phase++){
      const weather=weatherAt({seed:145,tick:phase*3600,climate});
      const visual=weatherPresentation(weather.kind);
      assert.ok(visual.label.length>0);
      assert.ok(Number.isInteger(visual.tint));
      assert.ok(visual.light>0&&visual.light<=1);
      assert.ok(visual.fogNear>0&&visual.fogFar>visual.fogNear);
    }
  }
});
test('storm lighting and fog are more restrictive than clear weather',()=>{
  const clear=weatherPresentation('clear');
  const storm=weatherPresentation('storm');
  assert.ok(storm.light<clear.light);
  assert.ok(storm.fogFar<clear.fogFar);
  assert.throws(()=>weatherPresentation('client-forged'),/Unknown weather/);
});
