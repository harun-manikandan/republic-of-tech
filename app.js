const supabase = window.supabase.createClient(
  'https://qjpvwteoqbhixdmrjpwa.supabase.co',
  'sb_publishable_rP88M-U0n_uQnsNjEZ1B9Q_uILNyjae'
);
const webhookURL = 'YOUR_DISCORD_WEBHOOK_URL';

// Live citizen count from the National Registry
async function loadRegistry(){
  const el = document.getElementById('citizenCount');
  if(!el) return;
  const { count, error } = await supabase
    .from('citizens').select('id',{count:'exact',head:true});
  el.textContent = error ? '1' : (count + 1); // +1 for the President
}
loadRegistry();

document.getElementById('claimForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('statusMessage');
  msg.textContent = 'The Registry is processing your petition…';
  msg.style.color = 'var(--teal)';

  const fullName = document.getElementById('fullName').value.trim();
  const discordUser = document.getElementById('discordUser').value.trim();
  const specialty = document.getElementById('specialty').value;
  const citizenId = 'ROT-' + Math.floor(1000 + Math.random()*9000);
  const joinDate = new Date().toLocaleDateString('en-GB');

  try {
    const { error } = await supabase.from('citizens').insert([{
      full_name: fullName, discord_user: discordUser,
      specialty, citizen_id: citizenId, join_date: joinDate
    }]);
    if (error) throw error;

    msg.textContent = 'Citizenship granted. The Republic welcomes you.';
    msg.style.color = 'var(--gold-deep)';

    if (webhookURL !== 'YOUR_DISCORD_WEBHOOK_URL') {
      fetch(webhookURL, { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ embeds:[{
          title:'🏛️ New Citizen of the Republic',
          description:`**Name:** ${fullName}\n**Discord:** ${discordUser}\n**Ministry:** ${specialty}\n**National ID:** \`${citizenId}\``,
          color: 0xc9a227,
          footer:{text:'Republic of Technology · National Registry'}
        }]})
      }).catch(()=>{});
    }

    document.getElementById('id-display').style.display='block';
    drawPassport(fullName, discordUser, specialty, citizenId, joinDate);
    document.getElementById('id-display').scrollIntoView({behavior:'smooth'});
    loadRegistry();
  } catch (err) {
    console.error(err);
    msg.textContent = 'The Registry could not be reached. Check the console.';
    msg.style.color = '#b3402f';
  }
});

function drawPassport(name, discord, ministry, id, date){
  const c = document.getElementById('idCard');
  const x = c.getContext('2d');
  const W = c.width, H = c.height;

  const g = x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0b1f3a'); g.addColorStop(1,'#071528');
  x.fillStyle=g; x.fillRect(0,0,W,H);

  x.strokeStyle='#c9a227'; x.lineWidth=3; x.strokeRect(6,6,W-12,H-12);
  x.strokeStyle='rgba(201,162,39,.35)'; x.lineWidth=1; x.strokeRect(12,12,W-24,H-24);

  // emblem
  x.fillStyle='#c9a227'; x.beginPath(); x.arc(46,46,18,0,7); x.fill();
  x.fillStyle='#071528'; x.font='bold 18px Georgia'; x.fillText('★',38,53);

  x.fillStyle='#fff'; x.font='bold 17px Georgia'; x.fillText('REPUBLIC OF TECHNOLOGY',78,42);
  x.fillStyle='#c9a227'; x.font='9px Arial'; x.fillText('P A S S P O R T ·  E X   C O D E   C I V I T A S',78,58);

  x.strokeStyle='rgba(46,196,182,.5)'; x.beginPath(); x.moveTo(20,72); x.lineTo(W-20,72); x.stroke();

  x.fillStyle='#2ec4b6'; x.font='bold 14px Georgia'; x.fillText('ID  '+id,20,96);
  x.fillStyle='#eaf2fb'; x.font='13px Georgia';
  x.fillText('Name      '+name,20,122);
  x.fillText('Handle    '+discord,20,144);
  x.fillText('Ministry  '+ministry,20,166);
  x.fillStyle='#9fb3c8'; x.font='11px Arial';
  x.fillText('Issued '+date+'  ·  ',20,188);

  // machine-readable zone (like real passports)
  x.fillStyle='#f7f3e9'; x.fillRect(20,204,W-40,34);
  x.fillStyle='#0b1f3a'; x.font='bold 11px monospace';
  const mrz=('P<ROT'+name.toUpperCase().replace(/[^A-Z]/g,'<')+'<<'+id).padEnd(44,'<').slice(0,44);
  x.fillText(mrz,26,218);
  x.fillText(''.padEnd(44,'<').slice(0,44),26,232);

  document.getElementById('downloadBtn').href=c.toDataURL('image/png');
}
