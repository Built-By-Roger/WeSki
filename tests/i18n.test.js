import { describe, it, expect } from 'vitest';
import EN from '../src/i18n/en.js';
import { LANGS, t, trText, useTable } from '../src/i18n.js';
import { placeTr } from '../src/placenames.js';

const holes = (s) => [...String(s).matchAll(/\{(\d)\}/g)].map((m) => m[1]).sort().join(',');

describe('translations', () => {
  for (const [code] of LANGS.filter(([c]) => c !== 'en')) {
    it(`${code}: every entry matches an English one and keeps its {0} {1} slots`, async () => {
      const tbl = (await import(`../src/i18n/${code}.js`)).default;
      const bad = [];
      for (const [id, tr] of Object.entries(tbl)) {
        if (!(id in EN)) bad.push(`${id}: no English entry`);
        else if (holes(tr) !== holes(EN[id])) bad.push(`${id}: slots ${holes(tr)} vs ${holes(EN[id])}`);
      }
      expect(bad).toEqual([]);
      const missing = Object.keys(EN).filter((id) => !(id in tbl));
      expect(missing.length).toBeLessThan(10);
    });
  }
  it('translates whole phrases, patterns and pieces', async () => {
    useTable('es', (await import('../src/i18n/es.js')).default);
    expect(t('Directions to {0}', 'Bob')).toBe('Cómo llegar a Bob');
    expect(trText('Use my location')).toBe('Usar mi ubicación');
    expect(trText('  Directions to Lift 7 ')).toBe('  Cómo llegar a Lift 7 ');
    expect(trText('Live · updated just now · on a lift')).toBe('En directo · actualizado ahora mismo · en un remonte');
    expect(trText('Upper Northway')).toBe('Upper Northway');
    expect([t('Explorer'), trText('Explorer')]).toEqual(['Explorador', 'Explorer']);   // a badge, but on the page also a run's name
    useTable('en', null);
    expect(t('Directions to {0}', 'Bob')).toBe('Directions to Bob');
  });
});

describe('place names', () => {
  it('translates the common words and leaves the name', () => {
    expect(placeTr('Talstation Furi', 'en')).toBe('Bottom station Furi');
    expect(placeTr('Gandegghütte', 'en')).toBe('Gandegg Hut');
    expect(placeTr('Refuge de Caron', 'de')).toBe('Hütte von Caron');
    expect(placeTr('Two Elk Lodge', 'de')).toBe('Two Elk Hütte');
  });
  it('adds nothing when the reader already understands it', () => {
    expect(placeTr('Golden Peak Lodge', 'en')).toBe(null);
    expect(placeTr('Talstation Furi', 'de')).toBe(null);
    expect(placeTr('Westendorf', 'en')).toBe(null);
    expect(placeTr('Chalet du Yéti', 'en')).toBe(null);
  });
  // a skier who needs help must not be sent to a chapel, a fire station or the valley (#879)
  it('says ski patrol or first aid only where the words together mean such a post', () => {
    expect(placeTr('Poste de Secours', 'en')).toBe('Ski patrol');
    expect(placeTr('Poste de secours sur pistes', 'en')).toBe('Ski patrol');
    expect(placeTr('Poste de secours des Crêtes', 'de')).toBe('Pistenrettung von Crêtes');
    expect(placeTr('Soccorso Piste', 'en')).toBe('Ski patrol');
    expect(placeTr('Berkshire East Patrol Hut', 'fr')).toBe('Berkshire East Secours des pistes');
    expect(placeTr('Castello Pronto Soccorso', 'en')).toBe('Castello First aid');
    expect(placeTr('First Aid', 'fr')).toBe('Premiers secours');
  });
  it('calls fire and rescue centres and mountain rescue what they are', () => {
    expect(placeTr("Centre d'incendie et de secours de Vars", 'en')).toBe('Fire and rescue station of Vars');
    expect(placeTr('Centre d’incendie et de secours', 'en')).toBe('Fire and rescue station');
    expect(placeTr("Centre de secours d'Abondance", 'en')).toBe('Fire and rescue station of Abondance');
    expect(placeTr('Bergrettung Bramberg', 'en')).toBe('Mountain rescue Bramberg');
    expect(placeTr('Bergrettung Sulden - Soccorso Alpino Solda', 'en')).toBe('Mountain rescue Sulden - Mountain rescue Solda');
  });
  it('reads the longer phrase first: a rescue post on the runs is no fire station', () => {
    for (const n of ['Centre de secours des pistes', 'Centre de secours sur pistes']) {
      expect(placeTr(n, 'en')).toBe('Ski patrol');
      expect(placeTr(n, 'de')).toBe('Pistenrettung');
      expect(placeTr(n, 'fr')).toBe(null);
    }
  });
  it('knows the German mountain rescue and the French piste service', () => {
    expect(placeTr('Bergwacht Lam', 'en')).toBe('Mountain rescue Lam');
    expect(placeTr('Bergwacht Oberstdorf', 'fr')).toBe('Secours en montagne Oberstdorf');
    expect(placeTr('Bergwacht Oberstdorf', 'de')).toBe(null);
    for (const n of ['Service des pistes', 'Sécurité des pistes']) {
      expect(placeTr(n, 'en')).toBe('Ski patrol');
      expect(placeTr(n, 'it')).toBe('Soccorso piste');
      expect(placeTr(n, 'fr')).toBe(null);
    }
  });
  it('does not promise help where those words can mean something else', () => {
    for (const n of ['Bergwacht', 'Tiroler Bergwacht', 'Bergwacht Reutte und Umgebung', 'Ehemalige Bergwacht', 'Alte Bergwacht', 'Berg- und Naturwacht', 'Garage du service des pistes', 'Service des pistes et du matériel']) {
      expect(placeTr(n, 'en'), n).toBe(null);
    }
    expect(placeTr('Bergwachthütte Kreuzeck', 'en')).toBe('Bergwacht Hut Kreuzeck');
    expect(placeTr('Parking du service des pistes', 'de')).not.toContain('Pistenrettung');
  });
  it('says the help words in all ten languages', () => {
    const L = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'ja', 'ko', 'zh'];
    const all = (n) => L.map((l) => placeTr(n, l));
    expect(all('First Aid')).toEqual([null, 'Primeros auxilios', 'Premiers secours', 'Erste Hilfe', 'Primo soccorso', 'Primeiros socorros', 'Eerste hulp', '救護所', '응급 처치', '急救站']);
    expect(all('Bergrettung')).toEqual(['Mountain rescue', 'Rescate en montaña', 'Secours en montagne', null, 'Soccorso alpino', 'Resgate em montanha', 'Bergredding', '山岳救助', '산악 구조대', '山地救援']);
    expect(all('Centre de secours')).toEqual(['Fire and rescue station', 'Parque de bomberos', null, 'Feuerwehr', 'Vigili del fuoco', 'Quartel de bombeiros', 'Brandweer', '消防署', '소방서', '消防站']);
  });
  it('shows the plain name where a help word alone settles nothing', () => {
    for (const n of ['Chapelle Notre-Dame du Bon Secours', 'Notre-Dame du bon secours', 'Centre Secours du Peclet', 'Snow Patrol Lodge',
      'Clinique vétérinaire', 'Vet Clinic', 'Ex Colonia Vigili del Fuoco']) {
      for (const l of ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'ja', 'ko', 'zh']) expect(placeTr(n, l), `${n} (${l})`).toBe(null);
    }
  });
  it('still translates a former hotel', () => expect(placeTr('Ex Albergo Albarella', 'en')).toBe('Ex Hotel Albarella'));
  it('leaves help words alone for those who read them as their own', () => {
    expect(placeTr('Poste de secours', 'fr')).toBe(null);
    expect(placeTr("Centre d'incendie et de secours de Vars", 'fr')).toBe(null);
    expect(placeTr('Bergrettung', 'de')).toBe(null);
    expect(placeTr('Soccorso Alpino', 'it')).toBe(null);
    expect(placeTr('Patrol Base', 'en')).toBe(null);
  });
});

describe('spoken directions follow the app language', () => {
  it('picks a phone voice that speaks the chosen language', async () => {
    const { pickVoice } = await import('../src/voice.js');
    const voices = [{ name: 'Samantha', lang: 'en-US', default: true }, { name: 'Anna', lang: 'de-DE' }, { name: 'Luciana', lang: 'pt-BR' }, { name: 'Kyoko (Enhanced)', lang: 'ja-JP' }, { name: 'Otoya', lang: 'ja-JP' }];
    expect(pickVoice('de-DE', voices).name).toBe('Anna');
    expect(pickVoice('pt-PT', voices).name).toBe('Luciana');
    expect(pickVoice('ja-JP', voices).name).toBe('Kyoko (Enhanced)');
    expect(pickVoice('ko-KR', voices)).toBe(null);
  });
  it('speaks the directions in the chosen language', async () => {
    const i18n = await import('../src/i18n.js');
    const { phrase } = await import('../src/voice.js').catch(() => ({}));
    const de = (await import('../src/i18n/de.js')).default;
    i18n.useTable('de', de);
    expect(i18n.speechLang()).toBe('de-DE');
    expect(i18n.t('You have arrived at {0}.', 'Gornergrat')).toBe(de[589].replace('{0}', 'Gornergrat'));
    i18n.useTable('en', null);
    expect(i18n.speechLang()).toBe('en-US');
    void phrase;
  });
});
