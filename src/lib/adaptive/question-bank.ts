import { z } from "zod";
import { LocalizedTextSchema, type LocalizedText } from "@/lib/types";

export const AdaptiveDifficultySchema = z.enum(["foundational", "applied", "transfer"]);
export type AdaptiveDifficulty = z.infer<typeof AdaptiveDifficultySchema>;

export const AdaptiveStageModeSchema = z.enum(["diagnostic", "transfer"]);
export type AdaptiveStageMode = z.infer<typeof AdaptiveStageModeSchema>;

export const AdaptiveQuestionSchema = z.object({
  id: z.string().min(1),
  lessonId: z.string().min(1),
  stage: AdaptiveStageModeSchema,
  conceptId: z.string().min(1),
  linkedSectionId: z.string().min(1),
  conceptLabel: LocalizedTextSchema,
  difficulty: AdaptiveDifficultySchema,
  prompt: LocalizedTextSchema,
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        text: LocalizedTextSchema,
      })
    )
    .length(3),
  correctOptionId: z.string().min(1),
  explanation: LocalizedTextSchema,
  remediationHint: LocalizedTextSchema,
});
export type AdaptiveQuestion = z.infer<typeof AdaptiveQuestionSchema>;

export const LessonAdaptiveBankSchema = z.object({
  lessonId: z.string().min(1),
  diagnostic: z.array(AdaptiveQuestionSchema).length(3),
  transfer: z.array(AdaptiveQuestionSchema).length(3),
});
export type LessonAdaptiveBank = z.infer<typeof LessonAdaptiveBankSchema>;

const RAW_ADAPTIVE_BANKS: Record<string, LessonAdaptiveBank> = {
  "linux-permissions-01": {
    lessonId: "linux-permissions-01",
    diagnostic: [
      {
        id: "dx-linux-1-bits",
        lessonId: "linux-permissions-01",
        stage: "diagnostic",
        conceptId: "rubric-rwx",
        linkedSectionId: "rwx-basics",
        conceptLabel: {
          en: "Read / Write / Execute bits",
          hi: "Read / Write / Execute बिट्स",
          te: "Read / Write / Execute బిట్లు",
        },
        difficulty: "foundational",
        prompt: {
          en: "Which permission value lets a user only run a compiled tool or script without modifying it?",
          hi: "कौन-सा अनुमति मान उपयोगकर्ता को फ़ाइल बदले बिना उसे चलाने देता है?",
          te: "ఫైల్‌ను మార్చకుండా కేవలం రన్ చేయడానికి ఏ అనుమతి విలువ అనుమతిస్తుంది?",
        },
        options: [
          { id: "a", text: { en: "Write (2)", hi: "Write (2)", te: "Write (2)" } },
          { id: "b", text: { en: "Execute (1)", hi: "Execute (1)", te: "Execute (1)" } },
          { id: "c", text: { en: "Read (4)", hi: "Read (4)", te: "Read (4)" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Execute (x = 1) permits running a file (and entering/searching a directory).",
          hi: "Execute (x = 1) फ़ाइल चलाने (और डायरेक्टरी में प्रवेश/खोज) की अनुमति देता है।",
          te: "Execute (x = 1) ఫైల్‌ను రన్ చేయడానికి (మరియు డైరెక్టరీలో ప్రవేశించడానికి) అనుమతిస్తుంది.",
        },
        remediationHint: {
          en: "Review the r=4, w=2, x=1 table in the Micro-Lesson and test the checkboxes in the Linux Lab.",
          hi: "माइक्रो-लेसन में r=4, w=2, x=1 तालिका देखें और Linux लैब में चेकबॉक्स आज़माएँ।",
          te: "మైక్రో-లెసన్‌లో r=4, w=2, x=1 పట్టికను చూసి Linux ల్యాబ్‌లో చెక్‌బాక్స్‌లను ప్రయత్నించండి.",
        },
      },
      {
        id: "dx-linux-2-ugo",
        lessonId: "linux-permissions-01",
        stage: "diagnostic",
        conceptId: "rubric-ugo",
        linkedSectionId: "who-ugo",
        conceptLabel: {
          en: "Owner / Group / Others scope",
          hi: "Owner / Group / Others स्तर",
          te: "Owner / Group / Others స్థాయి",
        },
        difficulty: "foundational",
        prompt: {
          en: "In a mode string like `-rw-r-----`, which audience gets zero permissions?",
          hi: "`-rw-r-----` में किस वर्ग को शून्य अनुमतियाँ मिलती हैं?",
          te: "`-rw-r-----` లో ఏ వర్గానికి ఏ అనుమతులూ ఉండవు?",
        },
        options: [
          { id: "a", text: { en: "Owner (u)", hi: "Owner (u)", te: "Owner (u)" } },
          { id: "b", text: { en: "Group (g)", hi: "Group (g)", te: "Group (g)" } },
          { id: "c", text: { en: "Others (o)", hi: "Others (o)", te: "Others (o)" } },
        ],
        correctOptionId: "c",
        explanation: {
          en: "The last three characters `---` belong to others (everyone outside owner and group).",
          hi: "अंतिम तीन अक्षर `---` others (मालिक और समूह के बाहर सभी) के लिए हैं।",
          te: "చివరి మూడు అక్షరాలు `---` others (యజమాని, సమూహం వెలుపలి వారు) కోసం ఉంటాయి.",
        },
        remediationHint: {
          en: "Practice toggling Owner, Group, and Others rows separately inside the Linux Permission Playground.",
          hi: "Linux Permission Playground में Owner, Group और Others पंक्तियों को अलग-अलग बदलकर देखें।",
          te: "Linux Permission Playground లో Owner, Group, Others వరుసలను విడివిడిగా మార్చి చూడండి.",
        },
      },
      {
        id: "dx-linux-3-chmod",
        lessonId: "linux-permissions-01",
        stage: "diagnostic",
        conceptId: "rubric-chmod-640",
        linkedSectionId: "chmod-notation",
        conceptLabel: {
          en: "Least-privilege chmod choice",
          hi: "न्यूनतम अधिकार (chmod) चयन",
          te: "కనీస హక్కుల chmod ఎంపిక",
        },
        difficulty: "applied",
        prompt: {
          en: "You store a personal API key file on a shared lab machine. Which mode is safest?",
          hi: "साझा लैब मशीन पर निजी API कुंजी फ़ाइल के लिए कौन-सा मोड सबसे सुरक्षित है?",
          te: "షేర్డ్ ల్యాబ్ మెషీన్‌లో ప్రైవేట్ API కీ ఫైల్‌కు ఏ మోడ్ అత్యంత సురక్షితం?",
        },
        options: [
          { id: "a", text: { en: "chmod 600 secrets.env", hi: "chmod 600 secrets.env", te: "chmod 600 secrets.env" } },
          { id: "b", text: { en: "chmod 644 secrets.env", hi: "chmod 644 secrets.env", te: "chmod 644 secrets.env" } },
          { id: "c", text: { en: "chmod 777 secrets.env", hi: "chmod 777 secrets.env", te: "chmod 777 secrets.env" } },
        ],
        correctOptionId: "a",
        explanation: {
          en: "Mode `600` restricts read and write strictly to the owner — no group or public exposure.",
          hi: "मोड `600` केवल मालिक को पढ़ने/लिखने देता है — समूह या अन्य को कोई पहुँच नहीं।",
          te: "మోడ్ `600` కేవలం యజమానికే చదవడం/రాయడం ఇస్తుంది — సమూహం లేదా ఇతరులకు అనుమతి లేదు.",
        },
        remediationHint: {
          en: "Click the `600` vs `777` presets in the Linux Lab to compare exposure across all 3 scopes.",
          hi: "सभी 3 स्तरों पर जोखिम देखने के लिए Linux लैब में `600` और `777` प्रीसेट की तुलना करें।",
          te: "Linux ల్యాబ్‌లో `600`, `777` ప్రీసెట్‌లను పోల్చి తేడాను గమనించండి.",
        },
      },
    ],
    transfer: [
      {
        id: "tr-linux-1-dir",
        lessonId: "linux-permissions-01",
        stage: "transfer",
        conceptId: "rubric-rwx",
        linkedSectionId: "rwx-basics",
        conceptLabel: {
          en: "Read / Write / Execute bits",
          hi: "Read / Write / Execute बिट्स",
          te: "Read / Write / Execute బిట్లు",
        },
        difficulty: "transfer",
        prompt: {
          en: "A student gives a team folder `rw-` (no `x`) so teammates can create files. Why does creating a file still fail?",
          hi: "एक छात्र फ़ोल्डर पर `rw-` (`x` के बिना) देता है। फिर भी नई फ़ाइल बनाना क्यों असफल होता है?",
          te: "ఒక విద్యార్థి ఫోల్డర్‌కు `rw-` (`x` లేకుండా) ఇచ్చారు. అయినా కొత్త ఫైల్ సృష్టించడం ఎందుకు విఫలమవుతుంది?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Directories need execute (`x`) permission to traverse/search entries before write (`w`) works.",
              hi: "डायरेक्टरी में `w` काम करने से पहले प्रवेश/खोज के लिए `x` (execute) आवश्यक है।",
              te: "డైరెక్టరీలో `w` పనిచేయాలంటే ప్రవేశించడానికి/వెతకడానికి `x` (execute) అవసరం.",
            },
          },
          {
            id: "b",
            text: {
              en: "Files can only be created when `chmod 777` is enabled.",
              hi: "फ़ाइलें केवल `chmod 777` चालू होने पर ही बनाई जा सकती हैं।",
              te: "`chmod 777` పెట్టినప్పుడే ఫైళ్లు సృష్టించగలము.",
            },
          },
          {
            id: "c",
            text: {
              en: "Read permission must always be removed before writing.",
              hi: "लिखने से पहले हमेशा read अनुमति हटानी पड़ती है।",
              te: "రాసే ముందు ఎప్పుడూ read అనుమతి తొలగించాలి.",
            },
          },
        ],
        correctOptionId: "a",
        explanation: {
          en: "On Linux directories, `x` controls traversal/search; without `x`, `w` cannot create or remove entries.",
          hi: "Linux डायरेक्टरी में `x` प्रवेश/खोज नियंत्रित करता है; बिना `x` के `w` प्रविष्टि नहीं जोड़/हटा सकता।",
          te: "Linux డైరెక్టరీలో `x` ప్రవేశాన్ని నియంత్రిస్తుంది; `x` లేకుండా `w` ఫైళ్లను సృష్టించలేదు.",
        },
        remediationHint: {
          en: "Re-read the Common Mistakes card about directory write vs. execute (`x`).",
          hi: "डायरेक्टरी में write बनाम execute (`x`) से जुड़ी Common Mistakes कार्ड फिर से पढ़ें।",
          te: "డైరెక్టరీలో write vs execute (`x`) గురించి Common Mistakes కార్డ్‌ను మళ్లీ చదవండి.",
        },
      },
      {
        id: "tr-linux-2-scope",
        lessonId: "linux-permissions-01",
        stage: "transfer",
        conceptId: "rubric-ugo",
        linkedSectionId: "who-ugo",
        conceptLabel: {
          en: "Owner / Group / Others scope",
          hi: "Owner / Group / Others स्तर",
          te: "Owner / Group / Others స్థాయి",
        },
        difficulty: "transfer",
        prompt: {
          en: "A deployment log belongs to `app:ops` and needs the `ops` team to read it without exposing it to other server users. What octal mode fits best?",
          hi: "`app:ops` की लॉग फ़ाइल केवल `ops` समूह को पढ़ने देनी है, अन्य उपयोगकर्ताओं को नहीं। सबसे उपयुक्त मोड क्या है?",
          te: "`app:ops` లాగ్ ఫైల్‌ను `ops` సమూహానికే చదవనివ్వాలి, ఇతరులకు కాదు. ఏ ఆక్టల్ మోడ్ సరైనది?",
        },
        options: [
          { id: "a", text: { en: "644", hi: "644", te: "644" } },
          { id: "b", text: { en: "640", hi: "640", te: "640" } },
          { id: "c", text: { en: "606", hi: "606", te: "606" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "`640` gives owner `rw-` (6), `ops` group `r--` (4), and others `---` (0).",
          hi: "`640` मालिक को `rw-` (6), `ops` समूह को `r--` (4), और अन्य को `---` (0) देता है।",
          te: "`640` యజమానికి `rw-` (6), `ops` సమూహానికి `r--` (4), ఇతరులకు `---` (0) ఇస్తుంది.",
        },
        remediationHint: {
          en: "Build `640` in the Linux Lab and verify Group is `r--` while Others is `---`.",
          hi: "Linux लैब में `640` बनाकर जाँचें कि Group `r--` और Others `---` है।",
          te: "Linux ల్యాబ్‌లో `640` సెట్ చేసి Group `r--`, Others `---` అని నిర్ధారించండి.",
        },
      },
      {
        id: "tr-linux-3-harden",
        lessonId: "linux-permissions-01",
        stage: "transfer",
        conceptId: "rubric-chmod-640",
        linkedSectionId: "chmod-notation",
        conceptLabel: {
          en: "Least-privilege chmod choice",
          hi: "न्यूनतम अधिकार (chmod) चयन",
          te: "కనీస హక్కుల chmod ఎంపిక",
        },
        difficulty: "transfer",
        prompt: {
          en: "A teammate suggests fixing a `Permission denied` error on a config file by running `chmod 777 config.yaml`. What should you do instead?",
          hi: "`Permission denied` हटाने के लिए साथी `chmod 777 config.yaml` कहता है। आपको क्या करना चाहिए?",
          te: "`Permission denied` లోపానికి సహోద్యోగి `chmod 777 config.yaml` అంటున్నారు. మీరు ఏమి చేయాలి?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Run `chmod 777` temporarily and leave it until the sprint ends.",
              hi: "स्प्रिंट खत्म होने तक अस्थायी रूप से `chmod 777` चला दें।",
              te: "స్ప్రింట్ ముగిసే వరకు తాత్కాలికంగా `chmod 777` వాడండి.",
            },
          },
          {
            id: "b",
            text: {
              en: "Check who actually needs access and grant only the minimum required bits (e.g., `640` or `600`).",
              hi: "जाँचें कि किसे वास्तव में पहुँच चाहिए और केवल न्यूनतम आवश्यक बिट्स (`640` या `600`) दें।",
              te: "నిజంగా ఎవరికి అనుమతి కావాలో చూసి కనీస అవసరమైన బిట్లే (`640` లేదా `600`) ఇవ్వండి.",
            },
          },
          {
            id: "c",
            text: {
              en: "Add execute permission (`+x`) to every config file.",
              hi: "हर कॉन्फ़िग फ़ाइल में execute (`+x`) अनुमति जोड़ दें।",
              te: "ప్రతి కాన్ఫిగ్ ఫైల్‌కు execute (`+x`) అనుమతి కలపండి.",
            },
          },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Least privilege solves permission errors safely without opening global write/execute risk.",
          hi: "न्यूनतम अधिकार बिना वैश्विक जोखिम खोले अनुमति त्रुटि को सुरक्षित रूप से ठीक करता है।",
          te: "కనీస హక్కుల విధానం ప్రపంచవ్యాప్త ప్రమాదం లేకుండా అనుమతి లోపాన్ని సురక్షితంగా పరిష్కరిస్తుంది.",
        },
        remediationHint: {
          en: "Try Teach-Back again and explain why least privilege (`600`/`640`) beats `777`.",
          hi: "Teach-Back दोबारा आज़माएँ और समझाएँ कि न्यूनतम अधिकार (`600`/`640`) `777` से बेहतर क्यों है।",
          te: "Teach-Back మళ్లీ ప్రయత్నించి `777` కంటే `600`/`640` ఎందుకు సురక్షితమో వివరించండి.",
        },
      },
    ],
  },
  "python-validation-01": {
    lessonId: "python-validation-01",
    diagnostic: [
      {
        id: "dx-py-1-parse",
        lessonId: "python-validation-01",
        stage: "diagnostic",
        conceptId: "rubric-py-parse",
        linkedSectionId: "never-trust-input",
        conceptLabel: {
          en: "Safe type parsing",
          hi: "सुरक्षित टाइप पार्सिंग",
          te: "సురక్షిత టైప్ పార్సింగ్",
        },
        difficulty: "foundational",
        prompt: {
          en: "What type does Python's `input()` function always return?",
          hi: "Python का `input()` फ़ंक्शन हमेशा किस प्रकार का मान लौटाता है?",
          te: "Python `input()` ఫంక్షన్ ఎప్పుడూ ఏ డేటా టైప్‌ను తిరిగి ఇస్తుంది?",
        },
        options: [
          { id: "a", text: { en: "str (string)", hi: "str (स्ट्रिंग)", te: "str (స్ట్రింగ్)" } },
          { id: "b", text: { en: "int if the user types digits", hi: "अंक टाइप करने पर int", te: "అంకెలు టైప్ చేస్తే int" } },
          { id: "c", text: { en: "Automatically inferred JSON", hi: "अपने-आप पहचाना गया JSON", te: "ఆటోమేటిక్‌గా గుర్తించిన JSON" } },
        ],
        correctOptionId: "a",
        explanation: {
          en: "`input()` always returns `str`; convert explicitly with `int()`/`float()` inside `try/except ValueError`.",
          hi: "`input()` हमेशा `str` देता है; `try/except ValueError` में `int()`/`float()` से सुरक्षित बदलें।",
          te: "`input()` ఎప్పుడూ `str` ఇస్తుంది; `try/except ValueError` లో `int()`/`float()` తో మార్చాలి.",
        },
        remediationHint: {
          en: "Test non-numeric strings in the Python Input Validation Simulator.",
          hi: "Python Input Validation Simulator में गैर-संख्यात्मक स्ट्रिंग आज़माएँ।",
          te: "Python Input Validation Simulator లో సంఖ్యేతర స్ట్రింగ్‌లను పరీక్షించండి.",
        },
      },
      {
        id: "dx-py-2-allowlist",
        lessonId: "python-validation-01",
        stage: "diagnostic",
        conceptId: "rubric-py-allowlist",
        linkedSectionId: "allowlist-over-blocklist",
        conceptLabel: {
          en: "Allowlist over blocklist",
          hi: "ब्लॉकलिस्ट से बेहतर अलाउलिस्ट",
          te: "బ్లాక్‌లిస్ట్ కంటే అలౌలిస్ట్",
        },
        difficulty: "foundational",
        prompt: {
          en: "Why is checking `role in {'student', 'mentor'}` safer than blocking `'admin'`?",
          hi: "`'admin'` को ब्लॉक करने से `role in {'student', 'mentor'}` जाँचना क्यों सुरक्षित है?",
          te: "`'admin'` ను బ్లాక్ చేయడం కంటే `role in {'student', 'mentor'}` తనిఖీ చేయడం ఎందుకు సురక్షితం?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Allowlists accept only known valid values and reject unexpected inputs automatically.",
              hi: "अलाउलिस्ट केवल ज्ञात मान्य मान स्वीकार करती है और अनपेक्षित इनपुट अपने-आप अस्वीकार करती है।",
              te: "అలౌలిస్ట్ తెలిసిన సరైన విలువల్నే అనుమతిస్తుంది మరియు ఊహించని ఇన్‌పుట్‌లను తిరస్కరిస్తుంది.",
            },
          },
          {
            id: "b",
            text: {
              en: "Sets run only on Linux servers.",
              hi: "Sets केवल Linux सर्वर पर चलते हैं।",
              te: "Sets కేవలం Linux సర్వర్లలోనే పనిచేస్తాయి.",
            },
          },
          {
            id: "c",
            text: {
              en: "Blocklists are impossible to write in Python.",
              hi: "Python में ब्लॉकलिस्ट लिखना असंभव है।",
              te: "Python లో బ్లాక్‌లిస్ట్ రాయడం అసాధ్యం.",
            },
          },
        ],
        correctOptionId: "a",
        explanation: {
          en: "Attackers bypass blocklists with synonyms or casing (`ADMIN`, `superuser`), whereas allowlists fail closed.",
          hi: "हमलावर पर्यायवाची या केस बदलकर (`ADMIN`, `superuser`) ब्लॉकलिस्ट को पार कर सकते हैं।",
          te: "దాడి చేసేవారు `ADMIN`, `superuser` వంటి వాటితో బ్లాక్‌లిస్ట్‌ను దాటేస్తారు; అలౌలిస్ట్ సురక్షితం.",
        },
        remediationHint: {
          en: "Review the Allowlist vs Blocklist section in the Micro-Lesson.",
          hi: "माइक्रो-लेसन में Allowlist बनाम Blocklist अनुभाग पढ़ें।",
          te: "మైక్రో-లెసన్‌లో Allowlist vs Blocklist విభాగాన్ని చూడండి.",
        },
      },
      {
        id: "dx-py-3-eval",
        lessonId: "python-validation-01",
        stage: "diagnostic",
        conceptId: "rubric-py-no-eval",
        linkedSectionId: "never-eval",
        conceptLabel: {
          en: "Reject eval() on untrusted input",
          hi: "अनट्रस्टेड इनपुट पर eval() से बचाव",
          te: "నమ్మదగని ఇన్‌పుట్‌పై eval() నిషేధం",
        },
        difficulty: "applied",
        prompt: {
          en: "What should replace `eval(user_payload)` when parsing structured data from a form?",
          hi: "फ़ॉर्म से संरचित डेटा पढ़ने के लिए `eval(user_payload)` के बजाय क्या उपयोग करें?",
          te: "ఫారమ్ నుండి వచ్చిన డేటాను చదవడానికి `eval(user_payload)` బదులు ఏమి వాడాలి?",
        },
        options: [
          { id: "a", text: { en: "exec(user_payload)", hi: "exec(user_payload)", te: "exec(user_payload)" } },
          { id: "b", text: { en: "json.loads() + schema validation", hi: "json.loads() + स्कीमा सत्यापन", te: "json.loads() + స్కీమా ధృవీకరణ" } },
          { id: "c", text: { en: "os.system(user_payload)", hi: "os.system(user_payload)", te: "os.system(user_payload)" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "`json.loads()` parses pure data without executing arbitrary Python code.",
          hi: "`json.loads()` बिना मनमाना Python कोड चलाए शुद्ध डेटा पार्स करता है।",
          te: "`json.loads()` కోడ్‌ను అమలు చేయకుండా కేవలం డేటాను మాత్రమే పార్స్ చేస్తుంది.",
        },
        remediationHint: {
          en: "Run the `eval()` injection case in the Python Validation Simulator to see why it is blocked.",
          hi: "Python Validation Simulator में `eval()` उदाहरण चलाकर देखें कि यह क्यों अवरुद्ध होता है।",
          te: "Python Validation Simulator లో `eval()` ఉదాహరణను చూసి అది ఎందుకు ప్రమాదకరమో తెలుసుకోండి.",
        },
      },
    ],
    transfer: [
      {
        id: "tr-py-1-range",
        lessonId: "python-validation-01",
        stage: "transfer",
        conceptId: "rubric-py-parse",
        linkedSectionId: "never-trust-input",
        conceptLabel: {
          en: "Safe type parsing",
          hi: "सुरक्षित टाइप पार्सिंग",
          te: "సురక్షిత టైప్ పార్సింగ్",
        },
        difficulty: "transfer",
        prompt: {
          en: "A hostel fee form receives `months = \"-3\"`. `int(months)` succeeds! What validation step is still missing?",
          hi: "हॉस्टल फ़ीस फ़ॉर्म में `months = \"-3\"` आता है और `int(months)` सफल होता है। क्या कमी रह गई?",
          te: "హాస్టల్ ఫీజు ఫారమ్‌కు `months = \"-3\"` వచ్చి `int(months)` సఫలమైంది. ఇంకా ఏ తనిఖీ లోపించింది?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Domain range checking (e.g., `1 <= n <= 12`).",
              hi: "सीमा जाँच (जैसे `1 <= n <= 12`)।",
              te: "పరిధి తనిఖీ (ఉదా. `1 <= n <= 12`).",
            },
          },
          {
            id: "b",
            text: {
              en: "Catching bare `except:` silently.",
              hi: "खाली `except:` लगाकर त्रुटि छुपाना।",
              te: "ఖాళీ `except:` తో లోపాన్ని దాచిపెట్టడం.",
            },
          },
          {
            id: "c",
            text: {
              en: "Converting the integer back to `eval()`.",
              hi: "संख्या को फिर से `eval()` में भेजना।",
              te: "సంఖ్యను మళ్లీ `eval()` కు పంపడం.",
            },
          },
        ],
        correctOptionId: "a",
        explanation: {
          en: "Type parsing only guarantees format; business range checks (`1 <= n <= 12`) prevent negative-fee logic bugs.",
          hi: "टाइप पार्सिंग केवल प्रारूप जाँचती है; सीमा जाँच (`1 <= n <= 12`) नकारात्मक फ़ीस बग रोकती है।",
          te: "టైప్ పార్సింగ్ ఫార్మాట్‌నే చూస్తుంది; పరిధి తనిఖీ (`1 <= n <= 12`) నెగటివ్ ఫీజు బగ్స్‌ను ఆపుతుంది.",
        },
        remediationHint: {
          en: "Add both parsing (`ValueError`) and explicit range checks when teaching back.",
          hi: "Teach-Back में पार्सिंग (`ValueError`) और सीमा जाँच दोनों का उल्लेख करें।",
          te: "Teach-Back లో పార్సింగ్ (`ValueError`), పరిధి తనిఖీ రెండింటినీ వివరించండి.",
        },
      },
      {
        id: "tr-py-2-allow",
        lessonId: "python-validation-01",
        stage: "transfer",
        conceptId: "rubric-py-allowlist",
        linkedSectionId: "allowlist-over-blocklist",
        conceptLabel: {
          en: "Allowlist over blocklist",
          hi: "ब्लॉकलिस्ट से बेहतर अलाउलिस्ट",
          te: "బ్లాక్‌లిస్ట్ కంటే అలౌలిస్ట్",
        },
        difficulty: "transfer",
        prompt: {
          en: "A CSV export route takes a `sort_col` query string. How should you validate it before building a query?",
          hi: "CSV एक्सपोर्ट रूट `sort_col` पैरामीटर लेता है। क्वेरी बनाने से पहले इसे कैसे सत्यापित करें?",
          te: "CSV ఎక్స్‌పోర్ట్ రూట్ `sort_col` పారామీటర్ తీసుకుంటుంది. క్వెరీకి ముందు ఎలా ధృవీకరించాలి?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Strip semicolons and pass the raw string through.",
              hi: "अर्धविराम हटाकर कच्ची स्ट्रिंग आगे भेज दें।",
              te: "సెమికోలన్లు తీసివేసి నేరుగా పంపండి.",
            },
          },
          {
            id: "b",
            text: {
              en: "Match against a fixed allowlist of permitted column names (`{'date', 'amount', 'name'}`).",
              hi: "अनुमत कॉलम नामों की निश्चित अलाउलिस्ट (`{'date', 'amount', 'name'}`) से मिलान करें।",
              te: "అనుమతించిన కాలమ్ పేర్ల అలౌలిస్ట్ (`{'date', 'amount', 'name'}`) తో సరిపోల్చండి.",
            },
          },
          {
            id: "c",
            text: {
              en: "Check only that `len(sort_col) < 30`.",
              hi: "केवल यह जाँचें कि `len(sort_col) < 30` है।",
              te: "కేవలం `len(sort_col) < 30` అని మాత్రమే చూడండి.",
            },
          },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Identifiers like column names cannot be parameterized safely in most SQL engines — strict allowlisting is essential.",
          hi: "कॉलम नामों को अधिकतर SQL इंजन में पैरामीटराइज़ नहीं किया जा सकता, इसलिए सख्त अलाउलिस्ट ज़रूरी है।",
          te: "కాలమ్ పేర్లను ఎక్కువ SQL ఇంజిన్లలో పారామీటరైజ్ చేయలేము కాబట్టి ఖచ్చితమైన అలౌలిస్ట్ అవసరం.",
        },
        remediationHint: {
          en: "Revisit the allowlist code snippet in the Micro-Lesson.",
          hi: "माइक्रो-लेसन में अलाउलिस्ट कोड उदाहरण दोबारा देखें।",
          te: "మైక్రో-లెసన్‌లోని అలౌలిస్ట్ కోడ్ ఉదాహరణను మళ్లీ చూడండి.",
        },
      },
      {
        id: "tr-py-3-safe-calc",
        lessonId: "python-validation-01",
        stage: "transfer",
        conceptId: "rubric-py-no-eval",
        linkedSectionId: "never-eval",
        conceptLabel: {
          en: "Reject eval() on untrusted input",
          hi: "अनट्रस्टेड इनपुट पर eval() से बचाव",
          te: "నమ్మదగని ఇన్‌పుట్‌పై eval() నిషేధం",
        },
        difficulty: "transfer",
        prompt: {
          en: "A calculator app wants to evaluate `" + "2 + 3" + "` from user text safely. Which approach prevents code execution?",
          hi: "कैलकुलेटर ऐप को उपयोगकर्ता टेक्स्ट सुरक्षित गणना करनी है। कौन-सा तरीका कोड निष्पादन रोकता है?",
          te: "కాలిక్యులేటర్ యాప్ యూజర్ టెక్స్ట్ నుండి సురక్షితంగా గణన చేయాలి. ఏ విధానం కోడ్ అమలును ఆపుతుంది?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Use `eval()` after blocking the word `import`.",
              hi: "`import` शब्द ब्लॉक करके `eval()` चलाएँ।",
              te: "`import` పదాన్ని బ్లాక్ చేసి `eval()` వాడండి.",
            },
          },
          {
            id: "b",
            text: {
              en: "Parse numbers and an operator explicitly via an allowlisted operator map (never `eval()`).",
              hi: "संख्याओं और ऑपरेटर को स्पष्ट रूप से अलाउलिस्ट मैप से पार्स करें (कभी `eval()` नहीं)।",
              te: "సంఖ్యలను, ఆపరేటర్‌ను అలౌలిస్ట్ మ్యాప్ ద్వారా స్పష్టంగా పార్స్ చేయండి (`eval()` వద్దు).",
            },
          },
          {
            id: "c",
            text: {
              en: "Wrap `eval()` inside `try/except Exception`.",
              hi: "`eval()` को `try/except Exception` में लपेट दें।",
              te: "`eval()` ను `try/except Exception` లో ఉంచండి.",
            },
          },
        ],
        correctOptionId: "b",
        explanation: {
          en: "`try/except` and keyword filters cannot sandbox `eval()`. Explicit parsing + an operator map prevents RCE.",
          hi: "`try/except` या शब्द फ़िल्टर `eval()` को सुरक्षित नहीं करते। स्पष्ट पार्सिंग + ऑपरेटर मैप सुरक्षित है।",
          te: "`try/except` లేదా పదాల ఫిల్టర్ `eval()` ను ఆపలేవు. స్పష్టమైన పార్సింగ్ మాత్రమే సురక్షితం.",
        },
        remediationHint: {
          en: "Remember: never wrap `eval()` in `try/except` — remove `eval()` completely.",
          hi: "याद रखें: `eval()` को `try/except` में न लपेटें — `eval()` को पूरी तरह हटाएँ।",
          te: "గుర్తుంచుకోండి: `eval()` ను `try/except` లో పెట్టకండి — పూర్తిగా తొలగించండి.",
        },
      },
    ],
  },
  "phishing-urls-01": {
    lessonId: "phishing-urls-01",
    diagnostic: [
      {
        id: "dx-ph-1-host",
        lessonId: "phishing-urls-01",
        stage: "diagnostic",
        conceptId: "rubric-phish-domain",
        linkedSectionId: "anatomy-of-url",
        conceptLabel: {
          en: "Real registrable domain",
          hi: "असली रजिस्टर किया गया डोमेन",
          te: "అసలైన రిజిస్టర్డ్ డొమైన్",
        },
        difficulty: "foundational",
        prompt: {
          en: "In `https://bank.example.security-check.invalid/login`, which domain actually owns the server?",
          hi: "`https://bank.example.security-check.invalid/login` में सर्वर किस डोमेन का है?",
          te: "`https://bank.example.security-check.invalid/login` లో సర్వర్ నిజంగా ఏ డొమైన్‌కు చెందినది?",
        },
        options: [
          { id: "a", text: { en: "bank.example", hi: "bank.example", te: "bank.example" } },
          { id: "b", text: { en: "security-check.invalid", hi: "security-check.invalid", te: "security-check.invalid" } },
          { id: "c", text: { en: "/login", hi: "/login", te: "/login" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Always read the host right before the first single `/` — `security-check.invalid` is the real owner.",
          hi: "पहले एकल `/` से ठीक पहले वाला भाग असली मालिक है — यहाँ `security-check.invalid`।",
          te: "మొదటి సింగిల్ `/` కి ముందున్నదే అసలు యజమాని — ఇక్కడ `security-check.invalid`.",
        },
        remediationHint: {
          en: "Practice dissecting subdomains in the Phishing URL Lab inside the Micro-Lesson.",
          hi: "माइक्रो-लेसन के Phishing URL Lab में सबडोमेन पहचानने का अभ्यास करें।",
          te: "మైక్రో-లెసన్‌లోని Phishing URL Lab లో సబ్‌డొమైన్‌లను విడదీసి చూడండి.",
        },
      },
      {
        id: "dx-ph-2-https",
        lessonId: "phishing-urls-01",
        stage: "diagnostic",
        conceptId: "rubric-phish-https",
        linkedSectionId: "lookalikes-and-at",
        conceptLabel: {
          en: "HTTPS padlock myth",
          hi: "HTTPS लॉक भ्रम",
          te: "HTTPS తాళం అపోహ",
        },
        difficulty: "foundational",
        prompt: {
          en: "What does the browser HTTPS padlock guarantee?",
          hi: "ब्राउज़र का HTTPS लॉक क्या गारंटी देता है?",
          te: "బ్రౌజర్ HTTPS తాళం గుర్తు ఏమి హామీ ఇస్తుంది?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "That the website belongs to a trusted bank or college.",
              hi: "कि वेबसाइट किसी विश्वसनीय बैंक या कॉलेज की है।",
              te: "వెబ్‌సైట్ నమ్మకమైన బ్యాంకు లేదా కళాశాలదని.",
            },
          },
          {
            id: "b",
            text: {
              en: "Only that traffic in transit is encrypted — phishing sites also use HTTPS.",
              hi: "केवल यह कि डेटा एन्क्रिप्टेड है — फ़िशिंग साइटें भी HTTPS उपयोग करती हैं।",
              te: "కేవలం డేటా ఎన్‌క్రిప్ట్ అయిందని మాత్రమే — ఫిషింగ్ సైట్లు కూడా HTTPS వాడతాయి.",
            },
          },
          {
            id: "c",
            text: {
              en: "That downloads from the site are malware-free.",
              hi: "कि साइट के डाउनलोड मैलवेयर-मुक्त हैं।",
              te: "సైట్ నుండి వచ్చే డౌన్‌లోడ్‌లు వైరస్ లేకుండా ఉంటాయని.",
            },
          },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Free TLS certificates make HTTPS trivial for attackers; always verify the domain itself.",
          hi: "मुफ़्त TLS सर्टिफ़िकेट के कारण हमलावर भी HTTPS लगाते हैं; हमेशा असली डोमेन जाँचें।",
          te: "ఉచిత TLS సర్టిఫికెట్ల వల్ల దాడి చేసేవారూ HTTPS వాడతారు; ఎప్పుడూ అసలు డొమైన్‌ను తనిఖీ చేయండి.",
        },
        remediationHint: {
          en: "Remember: HTTPS encrypts the *pipe*, it does not vouch for the *sender*.",
          hi: "याद रखें: HTTPS *रास्ते* को सुरक्षित करता है, *भेजने वाले* की पहचान नहीं।",
          te: "గుర్తుంచుకోండి: HTTPS *మార్గాన్ని* ఎన్‌క్రిప్ట్ చేస్తుంది, *పంపిన వారిని* కాదు.",
        },
      },
      {
        id: "dx-ph-3-trick",
        lessonId: "phishing-urls-01",
        stage: "diagnostic",
        conceptId: "rubric-phish-tricks",
        linkedSectionId: "urgency-and-shorteners",
        conceptLabel: {
          en: "Urgency & URL tricks",
          hi: "जल्दबाज़ी व URL चालें",
          te: "తొందరపాటు & URL మోసాలు",
        },
        difficulty: "applied",
        prompt: {
          en: "An SMS warns: 'Scholarship cancelled in 15 min! Click shortened link now.' What is the safest step?",
          hi: "SMS चेतावनी: '15 मिनट में छात्रवृत्ति रद्द! अभी छोटे लिंक पर क्लिक करें।' सबसे सुरक्षित कदम क्या है?",
          te: "SMS హెచ్చరిక: '15 నిమిషాల్లో స్కాలర్‌షిప్ రద్దు! వెంటనే షార్ట్ లింక్ క్లిక్ చేయండి.' సురక్షితమైన పని ఏది?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Click fast so you do not miss the deadline.",
              hi: "समयसीमा न छूटे इसलिए तुरंत क्लिक करें।",
              te: "సమయం మించిపోకుండా వెంటనే క్లిక్ చేయండి.",
            },
          },
          {
            id: "b",
            text: {
              en: "Close the SMS and open the official scholarship portal via your bookmark or typed address.",
              hi: "SMS बंद करें और बुकमार्क या सीधे पते से आधिकारिक पोर्टल खोलें।",
              te: "SMS మూసివేసి బుక్‌మార్క్ లేదా అధికారిక అడ్రస్ ద్వారా పోర్టల్ తెరవండి.",
            },
          },
          {
            id: "c",
            text: {
              en: "Reply with your OTP to verify your account.",
              hi: "खाता सत्यापित करने के लिए OTP भेज दें।",
              te: "ఖాతా నిర్ధారించడానికి OTP పంపండి.",
            },
          },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Artificial urgency + shortened links hide the destination domain. Verify independently via official channels.",
          hi: "कृत्रिम जल्दबाज़ी और छोटे लिंक असली पता छुपाते हैं। आधिकारिक चैनल से अलग से जाँचें।",
          te: "కృత్రిమ తొందరపాటు, షార్ట్ లింకులు అసలు డొమైన్‌ను దాస్తాయి. అధికారిక ఛానెల్‌లో తనిఖీ చేయండి.",
        },
        remediationHint: {
          en: "Inspect the non-clickable phishing examples in the Micro-Lesson lab.",
          hi: "माइक्रो-लेसन लैब में गैर-क्लिक करने योग्य फ़िशिंग उदाहरणों की जाँच करें।",
          te: "మైక్రో-లెసన్ ల్యాబ్‌లో నాన్-క్లికబుల్ ఫిషింగ్ ఉదాహరణలను పరిశీలించండి.",
        },
      },
    ],
    transfer: [
      {
        id: "tr-ph-1-at",
        lessonId: "phishing-urls-01",
        stage: "transfer",
        conceptId: "rubric-phish-domain",
        linkedSectionId: "anatomy-of-url",
        conceptLabel: {
          en: "Real registrable domain",
          hi: "असली रजिस्टर किया गया डोमेन",
          te: "అసలైన రిజిస్టర్డ్ డొమైన్",
        },
        difficulty: "transfer",
        prompt: {
          en: "Where would a browser actually connect for `https://portal.college.edu@verify-id.invalid/reset`?",
          hi: "`https://portal.college.edu@verify-id.invalid/reset` में ब्राउज़र वास्तव में कहाँ जुड़ेगा?",
          te: "`https://portal.college.edu@verify-id.invalid/reset` లో బ్రౌజర్ నిజంగా ఎక్కడ కనెక్ట్ అవుతుంది?",
        },
        options: [
          { id: "a", text: { en: "portal.college.edu", hi: "portal.college.edu", te: "portal.college.edu" } },
          { id: "b", text: { en: "verify-id.invalid", hi: "verify-id.invalid", te: "verify-id.invalid" } },
          { id: "c", text: { en: "Both servers at once", hi: "दोनों सर्वर पर एक साथ", te: "రెండు సర్వర్లకు ఒకేసారి" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Everything before `@` is treated as user-info; the actual host is after `@` (`verify-id.invalid`).",
          hi: "`@` से पहले का भाग यूज़र-इन्फ़ो माना जाता है; असली होस्ट `@` के बाद (`verify-id.invalid`) है।",
          te: "`@` ముందు భాగం యూజర్-ఇన్ఫో మాత్రమే; అసలు హోస్ట్ `@` తర్వాత (`verify-id.invalid`) ఉంటుంది.",
        },
        remediationHint: {
          en: "Review the `@` symbol trick in the Phishing URL Lab.",
          hi: "Phishing URL Lab में `@` चिह्न वाली चाल फिर से देखें।",
          te: "Phishing URL Lab లో `@` చిహ్నం ట్రిక్‌ను మళ్లీ చూడండి.",
        },
      },
      {
        id: "tr-ph-2-homo",
        lessonId: "phishing-urls-01",
        stage: "transfer",
        conceptId: "rubric-phish-https",
        linkedSectionId: "lookalikes-and-at",
        conceptLabel: {
          en: "HTTPS padlock myth",
          hi: "HTTPS लॉक भ्रम",
          te: "HTTPS తాళం అపోహ",
        },
        difficulty: "transfer",
        prompt: {
          en: "A friend sends `https://exarnple.invalid` (with `rn` mimicking `m`) saying 'It has a lock icon so it is safe!' What is the flaw?",
          hi: "दोस्त `https://exarnple.invalid` (`m` जैसा `rn`) भेजकर कहता है 'लॉक है, सुरक्षित है!' गलती क्या है?",
          te: "స్నేహితుడు `https://exarnple.invalid` (`m` లాంటి `rn`) పంపి 'తాళం ఉంది కదా, సురక్షితం!' అన్నారు. లోపం ఏమిటి?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Visual typosquatting plus HTTPS still leads to an attacker-controlled domain.",
              hi: "मिलती-जुलती स्पेलिंग और HTTPS होने पर भी यह हमलावर का डोमेन हो सकता है।",
              te: "అక్షరాల మోసం (typosquatting) + HTTPS ఉన్నా అది దాడి చేసేవారి డొమైనే కావచ్చు.",
            },
          },
          {
            id: "b",
            text: {
              en: "HTTPS blocks all typosquatted domains automatically.",
              hi: "HTTPS सभी नकली स्पेलिंग वाले डोमेन अपने-आप रोक देता है।",
              te: "HTTPS అన్ని నకిలీ డొమైన్‌లను ఆటోమేటిక్‌గా ఆపేస్తుంది.",
            },
          },
          {
            id: "c",
            text: {
              en: "Domains cannot contain the letters `r` and `n` together.",
              hi: "डोमेन में `r` और `n` एक साथ नहीं हो सकते।",
              te: "డొమైన్‌లో `r`, `n` కలిసి ఉండలేవు.",
            },
          },
        ],
        correctOptionId: "a",
        explanation: {
          en: "HTTPS never checks whether a domain visually imitates another brand (`rn` vs `m`, `0` vs `O`).",
          hi: "HTTPS कभी नहीं जाँचता कि डोमेन किसी और ब्रांड की नकल (`rn` बनाम `m`) करता है या नहीं।",
          te: "HTTPS డొమైన్ మరొక బ్రాండ్‌ను అనుకరిస్తుందో లేదో (`rn` vs `m`) ఎప్పుడూ తనిఖీ చేయదు.",
        },
        remediationHint: {
          en: "Spell out suspect domains character-by-character before entering any credentials.",
          hi: "लॉगिन से पहले संदिग्ध डोमेन के अक्षर एक-एक करके जाँचें।",
          te: "లాగిన్ అయ్యే ముందు అనుమానాస్పద డొమైన్ అక్షరాలను ఒక్కొక్కటిగా చూడండి.",
        },
      },
      {
        id: "tr-ph-3-action",
        lessonId: "phishing-urls-01",
        stage: "transfer",
        conceptId: "rubric-phish-tricks",
        linkedSectionId: "urgency-and-shorteners",
        conceptLabel: {
          en: "Urgency & URL tricks",
          hi: "जल्दबाज़ी व URL चालें",
          te: "తొందరపాటు & URL మోసాలు",
        },
        difficulty: "transfer",
        prompt: {
          en: "You accidentally opened a suspicious login page from a short link before typing your password. What should you do next?",
          hi: "पासवर्ड टाइप किए बिना आप गलती से संदिग्ध लॉगिन पेज पर पहुँच गए। अगला सही कदम क्या है?",
          te: "పాస్‌వర్డ్ టైప్ చేయకముందే అనుమానాస్పద లాగిన్ పేజీ తెరిచారు. తదుపరి సరైన పని ఏమిటి?",
        },
        options: [
          {
            id: "a",
            text: {
              en: "Enter a fake password to test if it accepts it.",
              hi: "यह जाँचने के लिए नकली पासवर्ड डालें कि स्वीकार होता है या नहीं।",
              te: "అది పనిచేస్తుందో లేదో చూడటానికి నకిలీ పాస్‌వర్డ్ ఇవ్వండి.",
            },
          },
          {
            id: "b",
            text: {
              en: "Close the tab immediately without interacting, then report or verify via the official app/site.",
              hi: "बिना कुछ किए टैब तुरंत बंद करें, फिर आधिकारिक ऐप/साइट से रिपोर्ट या जाँच करें।",
              te: "ఏమీ టైప్ చేయకుండా ట్యాబ్ మూసివేసి, అధికారిక యాప్/సైట్ ద్వారా నిర్ధారించండి.",
            },
          },
          {
            id: "c",
            text: {
              en: "Forward the link to friends to ask if it looks real.",
              hi: "पूछने के लिए लिंक दोस्तों को फ़ॉरवर्ड कर दें।",
              te: "అసలైనదో కాదో అడగడానికి లింక్‌ను స్నేహితులకు ఫార్వర్డ్ చేయండి.",
            },
          },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Closing without interacting avoids submitting credentials or spreading the lure to classmates.",
          hi: "बिना कुछ किए बंद करने से क्रेडेंशियल सुरक्षित रहते हैं और लिंक आगे नहीं फैलता।",
          te: "ఏమీ చేయకుండా మూసివేస్తే పాస్‌వర్డ్ సురక్షితంగా ఉండి లింక్ ఇతరులకు వ్యాపించదు.",
        },
        remediationHint: {
          en: "Use Teach-Back to explain all 3 checks: real host, HTTPS myth, and urgency/shorteners.",
          hi: "Teach-Back में तीनों जाँचें समझाएँ: असली होस्ट, HTTPS भ्रम, और जल्दबाज़ी/शॉर्टनर।",
          te: "Teach-Back లో మూడు తనిఖీలనూ వివరించండి: అసలు హోస్ట్, HTTPS అపోహ, తొందరపాటు/షార్టనర్.",
        },
      },
    ],
  },
};

export const ADAPTIVE_BANKS: Record<string, LessonAdaptiveBank> = Object.fromEntries(
  Object.entries(RAW_ADAPTIVE_BANKS).map(([k, v]) => [k, LessonAdaptiveBankSchema.parse(v)])
);

export function getAdaptiveBank(lessonId: string): LessonAdaptiveBank | null {
  return ADAPTIVE_BANKS[lessonId] ?? null;
}

export function getLocalizedAdaptiveText(text: LocalizedText, lang: string): string {
  if (lang === "hi") return text.hi;
  if (lang === "te") return text.te;
  return text.en;
}
