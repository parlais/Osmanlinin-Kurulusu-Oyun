// Codex'in bağlı Studio oturumunda çalışır. Yeni model veya dışa aktarım başlatmaz.
// Girdiler: tools, mutlak depo yolu, kısa varlık adı ve tamamlanmış export_id.
// Araç yanıtını ekrana veya diske yazmadan doğrudan doğrulayıcıya ilet.
(async function indir(tools, proje, ad, exportId, hareket = false) {
  if (!/^[a-z][a-z0-9-]{0,62}$/.test(ad)) throw Error('Geçersiz varlık adı');
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(exportId))
    throw Error('Tamamlanmış bir Studio export_id gerekli');
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await tools.mcp__codex_apps__tripo_ai_tripo_get_model_export({export_id: exportId});
    const file = result.structuredContent?.export;
    if (!file?.download_url || file.export_id !== exportId || file.format !== 'glb')
      throw Error('Bu Studio aktarımı için hazır GLB bulunamadı');
    let p = await tools.exec_command({
      cmd: 'python3 Varliklar/Tripo/aktar.py ' + (hareket ? '--hareket ' : '--al ') + ad,
      workdir: proje, tty: true, yield_time_ms: 900
    });
    let out = p.output;
    for (let n = 0; n < 4 && p.session_id && !out.includes('Aktarım bekleniyor'); n++) {
      p = await tools.write_stdin({session_id:p.session_id, chars:'', yield_time_ms:500});
      out += p.output;
    }
    if (!p.session_id || !out.includes('Aktarım bekleniyor')) {
      if (p.session_id) await tools.write_stdin({session_id:p.session_id,chars:'\u0003'});
      throw Error('Yerel alıcı başlatılamadı');
    }
    p = await tools.write_stdin({
      session_id: p.session_id, chars: JSON.stringify({export:file}) + '\n', yield_time_ms: 10000
    });
    let report = p.output;
    while (p.session_id) {
      p = await tools.write_stdin({session_id:p.session_id, chars:'', yield_time_ms: 12000});
      report += p.output;
    }
    if (p.exit_code === 0) {
      const data = JSON.parse(report.trim());
      if (data.export_id !== exportId || data.asset !== ad || !data.sha256)
        throw Error('Aktarım makbuzu uyuşmuyor');
      return {asset:ad, path:(hareket?'Varliklar/Hareket/Studio/':'Varliklar/Tripo/Model/') + ad + '.glb',
              bytes:data.bytes, triangles:data.triangles, images:data.images, sha256:data.sha256};
    }
    if (!attempt && /HTTP (401|403)\b/.test(report)) continue;
    throw Error(/üzerine|sürüm|Üzerine/.test(report) ?
      'Aynı ad korunuyor. Ayrı bir sürüm adı gerekli.' : 'GLB aktarımı veya dosya doğrulaması başarısız.');
  }
})
