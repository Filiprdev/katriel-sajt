/**
 * Virtual Atelier interface text. Merged into the site dictionaries as `t.atelier` (src/i18n/index.ts).
 */
import type { ErrorCode } from './errors';

type Tip = { title: string; tips: string[] };
type ClientError = ErrorCode | 'network' | 'photo' | 'consent' | 'local-limit';

const en = {
  name: 'Katriel Virtual Atelier',
  /** Brand slogan: stays in English on both language versions. */
  slogan: 'Imagine it. Wear it. Become it.',
  badge: 'Virtual Atelier',
  tryOn: 'Try it on — Virtual Atelier',
  tryOnNote: 'See this piece on yourself with our AI atelier.',
  tryIt: 'Try it on',

  // /virtual-atelier/
  title: 'Virtual Atelier',
  metaDescription:
    'Katriel Virtual Atelier: upload a photo and see our handcrafted jewelry on yourself with an AI preview before you order.',
  intro: 'See a Katriel piece on yourself before you order. Add a photo and our AI atelier creates your preview in seconds.',
  howTitle: 'How it works',
  steps: [
    { title: 'Choose a piece', text: 'Every piece marked “Virtual Atelier” can be tried on.' },
    { title: 'Add your photo', text: 'A portrait for jewelry, a full-length photo for clothing.' },
    { title: 'See your preview', text: 'Ready in about 10–20 seconds. Save it, then order by phone or on Instagram.' },
  ],
  piecesEyebrow: 'Try on',
  piecesTitle: 'Pieces in the Virtual Atelier',
  noPieces: 'New pieces are coming to the Virtual Atelier soon.',
  unavailable:
    'The Virtual Atelier is temporarily unavailable. Please come back later, or order by phone or on Instagram.',

  // /virtual-atelier/<slug>/
  productTitle: (name: string) => `Try on ${name}`,
  productMeta: (name: string) => `See ${name} on yourself with the Katriel Virtual Atelier, an AI try-on preview.`,
  backToPiece: 'Back to the piece',
  step1: 'Your photo',
  guide: {
    jewelry: {
      title: 'A portrait works best',
      tips: [
        'Face the camera with your whole head, hair and shoulders in the frame.',
        'Keep the spot where the piece is worn visible: ears for earrings, neck for necklaces.',
        'Soft, even light. No sunglasses, hats or other jewelry or hair pieces.',
      ],
    },
    garment: {
      title: 'A full-length photo works best',
      tips: [
        'Stand straight with your whole body in the frame, head to toe.',
        'Fitted clothes, arms slightly away from your body.',
        'A plain background and even light.',
      ],
    },
  } as Record<'jewelry' | 'garment', Tip>,
  upload: 'Upload a photo',
  camera: 'Take a photo',
  change: 'Choose another photo',
  photoAlt: 'Your photo',
  fileHint: 'JPEG, PNG or HEIC. Your photo is resized on your device before it is sent.',
  step2: 'Before we begin',
  consent: 'I agree that my photo is sent to our AI partner only to create this preview and is not stored by Katriel.',
  privacyLink: 'How we handle your photo',
  create: 'Create my preview',
  creating: 'Creating your preview…',
  creatingNote: 'This usually takes 10–20 seconds. Please keep this page open.',
  resultTitle: 'Your preview',
  before: 'Before',
  after: 'After',
  compare: 'Compare before and after',
  resultAlt: (name: string) => `AI preview of you wearing ${name}`,
  share: 'Share your look',
  download: 'Download your look',
  shareTitle: 'My Katriel look',
  shareText: (name: string, url: string) => `My look with ${name}, created in the Katriel Virtual Atelier. ${url}`,
  order: 'Order this piece',
  tryAnother: 'Try another piece',
  tryAgain: 'Try with another photo',
  disclaimer: 'AI preview is approximate — fit, scale and sparkle may look different in person.',
  errors: {
    'bad-photo': 'We couldn’t use this photo. Please try a clear, well-lit photo where you are fully visible.',
    timeout: 'This is taking longer than usual. Please try again in a moment.',
    unavailable: 'The Virtual Atelier is temporarily unavailable. Please try again later.',
    busy: 'The atelier is very busy right now. Please try again in a minute.',
    'too-many': 'You have reached today’s limit of previews. Please come back tomorrow.',
    'local-limit': 'You have reached today’s limit of previews. Please come back tomorrow.',
    verification: 'We couldn’t confirm the security check. Please complete it again and retry.',
    'not-found': 'This piece is not available in the Virtual Atelier.',
    failed: 'Something went wrong while creating your preview. Please try again.',
    network: 'The connection was lost. Please check your internet and try again.',
    photo: 'Please add a photo first.',
    consent: 'Please confirm that you agree before we create your preview.',
  } as Record<ClientError, string>,

  // Home section
  home: {
    eyebrow: 'New · Virtual Atelier',
    title: 'Katriel Virtual Atelier',
    text: 'Try a piece on before you order. Add a photo and our AI atelier shows you wearing it, in seconds and from anywhere.',
    cta: 'Enter the Virtual Atelier',
  },

  // /privacy/
  privacy: {
    title: 'Virtual Atelier (AI try-on)',
    paragraphs: [
      'When you use the Virtual Atelier, the photo you choose is resized on your device and sent to our AI partner FASHN (FASHN AI, fashn.ai), which acts as our processor, only to create your preview. Katriel does not store your photo or the preview: the result is shown only in your browser, and “Save image” saves it on your device.',
      'FASHN deletes its temporary copy of your photo when the preview is finished, with an automatic cleanup within one day. The preview stays available at FASHN for 60 minutes and then expires. FASHN keeps a technical record of each request (time, settings and status, without your images) for usage analytics, and does not use your photos to train AI models.',
      'To protect the Virtual Atelier from automated abuse, the form uses Cloudflare Turnstile, which processes technical data such as your IP address and browser characteristics. To enforce the daily limit of previews, we store a one-way code derived from your IP address (not the address itself) for 24 hours with our database provider Upstash.',
      'You only send a photo after you tick the consent box, and you can stop at any time by leaving the page.',
    ],
    fashnLink: 'FASHN data retention',
  },
};

const sr: typeof en = {
  name: 'Katriel Virtual Atelier',
  slogan: 'Imagine it. Wear it. Become it.',
  badge: 'Virtual Atelier',
  tryOn: 'Isprobaj — Virtual Atelier',
  tryOnNote: 'Pogledaj ovaj komad na sebi uz naš AI atelje.',
  tryIt: 'Isprobaj',

  title: 'Virtual Atelier',
  metaDescription:
    'Katriel Virtual Atelier: dodaj svoju fotografiju i uz AI prikaz vidi naš ručno rađeni nakit na sebi pre poručivanja.',
  intro: 'Pogledaj Katriel komad na sebi pre nego što poručiš. Dodaj fotografiju i naš AI atelje za nekoliko sekundi pravi tvoj prikaz.',
  howTitle: 'Kako funkcioniše',
  steps: [
    { title: 'Izaberi komad', text: 'Svaki komad sa oznakom „Virtual Atelier“ može da se isproba.' },
    { title: 'Dodaj fotografiju', text: 'Portret za nakit, fotografiju celog stasa za odeću.' },
    { title: 'Pogledaj prikaz', text: 'Gotovo za oko 10–20 sekundi. Sačuvaj ga, pa poruči telefonom ili na Instagramu.' },
  ],
  piecesEyebrow: 'Isprobaj',
  piecesTitle: 'Komadi u Virtual Atelier-u',
  noPieces: 'Novi komadi uskoro stižu u Virtual Atelier.',
  unavailable:
    'Virtual Atelier je privremeno nedostupan. Svrati kasnije ili poruči telefonom ili na Instagramu.',

  productTitle: (name: string) => `Isprobaj ${name}`,
  productMeta: (name: string) => `Pogledaj ${name} na sebi uz Katriel Virtual Atelier, AI prikaz isprobavanja.`,
  backToPiece: 'Nazad na komad',
  step1: 'Tvoja fotografija',
  guide: {
    jewelry: {
      title: 'Najbolje je portret',
      tips: [
        'Gledaj u kameru, cela glava, kosa i ramena u kadru.',
        'Neka se vidi mesto gde se komad nosi: uši za minđuše, vrat za ogrlice.',
        'Meko, ravnomerno svetlo. Bez naočara za sunce, šešira, drugog nakita i ukrasa za kosu.',
      ],
    },
    garment: {
      title: 'Najbolja je fotografija celog stasa',
      tips: [
        'Stani uspravno, celo telo u kadru, od glave do pete.',
        'Pripijena odeća, ruke malo odmaknute od tela.',
        'Jednostavna pozadina i ravnomerno svetlo.',
      ],
    },
  },
  upload: 'Otpremi fotografiju',
  camera: 'Uslikaj se',
  change: 'Izaberi drugu fotografiju',
  photoAlt: 'Tvoja fotografija',
  fileHint: 'JPEG, PNG ili HEIC. Fotografija se smanjuje na tvom uređaju pre slanja.',
  step2: 'Pre nego što počnemo',
  consent: 'Slažem se da se moja fotografija šalje našem AI partneru samo radi ovog prikaza i da je Katriel ne čuva.',
  privacyLink: 'Kako postupamo sa fotografijom',
  create: 'Napravi moj prikaz',
  creating: 'Pravimo tvoj prikaz…',
  creatingNote: 'Obično traje 10–20 sekundi. Ne zatvaraj ovu stranicu.',
  resultTitle: 'Tvoj prikaz',
  before: 'Pre',
  after: 'Posle',
  compare: 'Uporedi pre i posle',
  resultAlt: (name: string) => `AI prikaz: ti sa komadom ${name}`,
  share: 'Podeli svoj izgled',
  download: 'Preuzmi svoj izgled',
  shareTitle: 'Moj Katriel izgled',
  shareText: (name: string, url: string) => `Moj izgled sa komadom ${name}, napravljen u Katriel Virtual Atelier-u. ${url}`,
  order: 'Poruči ovaj komad',
  tryAnother: 'Isprobaj drugi komad',
  tryAgain: 'Probaj sa drugom fotografijom',
  disclaimer: 'AI prikaz je približan — kroj, veličina i sjaj mogu uživo izgledati drugačije.',
  errors: {
    'bad-photo': 'Ne možemo da iskoristimo ovu fotografiju. Probaj jasnu, dobro osvetljenu fotografiju na kojoj se lepo vidiš.',
    timeout: 'Ovo traje duže nego obično. Pokušaj ponovo za trenutak.',
    unavailable: 'Virtual Atelier je privremeno nedostupan. Pokušaj ponovo kasnije.',
    busy: 'Atelje je trenutno veoma zauzet. Pokušaj ponovo za minut.',
    'too-many': 'Današnji broj prikaza je iskorišćen. Svrati ponovo sutra.',
    'local-limit': 'Današnji broj prikaza je iskorišćen. Svrati ponovo sutra.',
    verification: 'Bezbednosna provera nije uspela. Ponovi je i pokušaj ponovo.',
    'not-found': 'Ovaj komad nije dostupan u Virtual Atelier-u.',
    failed: 'Nešto nije u redu pri pravljenju prikaza. Pokušaj ponovo.',
    network: 'Veza je prekinuta. Proveri internet i pokušaj ponovo.',
    photo: 'Prvo dodaj fotografiju.',
    consent: 'Potvrdi da se slažeš pre nego što napravimo prikaz.',
  },

  home: {
    eyebrow: 'Novo · Virtual Atelier',
    title: 'Katriel Virtual Atelier',
    text: 'Isprobaj komad pre nego što poručiš. Dodaj fotografiju i naš AI atelje te za nekoliko sekundi prikazuje sa njim, odakle god da si.',
    cta: 'Uđi u Virtual Atelier',
  },

  privacy: {
    title: 'Virtual Atelier (AI isprobavanje)',
    paragraphs: [
      'Kada koristiš Virtual Atelier, fotografija koju izabereš smanjuje se na tvom uređaju i šalje našem AI partneru FASHN (FASHN AI, fashn.ai), koji je obrađuje u naše ime, samo radi pravljenja prikaza. Katriel ne čuva ni fotografiju ni prikaz: rezultat se prikazuje samo u tvom pregledaču, a „Sačuvaj sliku“ ga čuva na tvom uređaju.',
      'FASHN briše svoju privremenu kopiju fotografije kada je prikaz gotov, uz automatsko čišćenje u roku od jednog dana. Prikaz je kod FASHN-a dostupan 60 minuta, a zatim ističe. FASHN čuva tehnički zapis svakog zahteva (vreme, podešavanja i status, bez tvojih slika) radi statistike korišćenja i ne koristi tvoje fotografije za treniranje AI modela.',
      'Radi zaštite od automatizovane zloupotrebe, forma koristi Cloudflare Turnstile, koji obrađuje tehničke podatke kao što su IP adresa i karakteristike pregledača. Radi dnevnog ograničenja broja prikaza, kod našeg dobavljača baze podataka Upstash 24 sata čuvamo jednosmerni kod izveden iz tvoje IP adrese (ne samu adresu).',
      'Fotografiju šalješ tek kada označiš saglasnost, a u svakom trenutku možeš da odustaneš napuštanjem stranice.',
    ],
    fashnLink: 'FASHN: čuvanje podataka',
  },
};

export const atelierText = { en, sr };
