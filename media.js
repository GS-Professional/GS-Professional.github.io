// The init box and 29 fragments form one multiplexed H.264/AAC stream.
// Fetch only when a visitor requests playback.
export async function loadMedia(video, signal) {
  const mime = 'video/mp4; codecs="avc1.640028, mp4a.40.2"';
  const files = ['init.mp4', ...Array.from({length:28}, (_,i) => String(i+1).padStart(2,'0') + '.m4s')];
  // Keep the school-to-college transition on two smaller transport fragments.
  files.splice(13, 1, '13a.m4s', '13b.m4s');
  const get = async file => {
    const r = await fetch('assets/reel/' + file, {signal});
    if (!r.ok) throw Error(file + ' ('+r.status+')');
    return r.arrayBuffer();
  };
  function attach(media) {
    const url = URL.createObjectURL(media);
    video.src = url;
    signal.addEventListener('abort', () => URL.revokeObjectURL(url), {once:true});
  }
  const wait = (target, type) => new Promise((resolve, reject) => {
    const clean = () => {
      target.removeEventListener(type, done);
      target.removeEventListener('error', fail);
      signal.removeEventListener('abort', fail);
    };
    function done(){clean(); resolve()}
    function fail(){clean(); reject(Error('Stream closed'))}
    target.addEventListener(type, done);
    target.addEventListener('error', fail);
    signal.addEventListener('abort', fail);
  });
  let source, buffer;
  if (window.MediaSource?.isTypeSupported(mime)) {
    source = new MediaSource();
    const opened = wait(source, 'sourceopen');
    attach(source);
    await opened;
    source.duration = 45.1;
    buffer = source.addSourceBuffer(mime);
  }
  const packets = [];
  for (let at=0; at<files.length; at+=4) {
    const batch = await Promise.all(files.slice(at,at+4).map(get));
    for (const bytes of batch) {
      signal.throwIfAborted();
      if (!buffer) packets.push(bytes);
      else {
        buffer.appendBuffer(bytes);
        await wait(buffer, 'updateend');
      }
    }
  }
  if (source) source.endOfStream();
  else attach(new Blob(packets,{type:'video/mp4'}));
}
