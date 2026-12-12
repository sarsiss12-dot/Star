'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const reviewed=require('./savas-diplomasi-federasyon0-reviewed.json');
const sha=source=>createHash('sha256').update(source).digest('hex');

function stripSavasDiplomasiFederasyon0(name,source){
  const entry=reviewed[name];
  if(!entry||sha(source)!==entry.afterSha256)return source;
  for(const {after,before} of entry.hunks){
    assert.equal(source.split(after).length,2,name+' reviewed hunk');
    source=source.replace(after,()=>before);
  }
  assert.equal(sha(source),entry.beforeSha256,name+' PR #110 source');
  return source;
}

module.exports={stripSavasDiplomasiFederasyon0};
