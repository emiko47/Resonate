const fs=require('fs');
const genres=new Function(fs.readFileSync('src/mockdata/Genres.js','utf8').replace(/^export .*$/mg,'')+';return genres;')();
const communities=new Function('genres',fs.readFileSync('src/mockdata/Communities.js','utf8').replace(/^import .*$/mg,'').replace(/^export .*$/mg,'')+';return communitiesData;')(genres);
const quote=value=>"'"+String(value).replace(/'/g,"''")+"'";
const sql=communities.filter(group=>group.id.startsWith('sample-')).map(({posts,...data})=>`update public.communities set data=${quote(JSON.stringify(data))}::jsonb where id=${quote(data.id)} and data->'tags'='[null]'::jsonb;`).join('\n');
console.log(sql);
