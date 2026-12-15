/* =====================================================================
   ALL LESSON CONTENT LIVES HERE.
   Edit this file to change text. Search for "PLACEHOLDER" to find the
   parts still missing: Mika's APA concept.
   Simple HTML is allowed inside strings (<b>, <i>, <br>).
   ===================================================================== */

const PH = (m) => `<span class="ph">[PLACEHOLDER – ${["","Noman","Axl","Azaam","Mohammed","Mika","Vitor"][m]} research: replace this text in js/content.js]</span>`;

window.CONTENT = {
  title: "Say It Clearly, Back It Up",
  subtitle: "Professional communication at work & academic writing for your bachelor's thesis",

  /* Team. Rename "name" to your real names. */
  members: {
    1: { name: "Noman", img: "member1", faces: 3 },
    2: { name: "Axl", img: "member2", faces: 3 },
    3: { name: "Azaam", img: "member3", faces: 2 },
    4: { name: "Mohammed", img: "member4", faces: 3 },
    5: { name: "Mika", img: "member5", faces: 0 },
    6: { name: "Vitor", img: "member6", faces: 3 },
  },

  /* Default student teams for the scoreboard (editable in the app too). */
  teams: ["Team A", "Team B", "Team C", "Team D"],

  /* Live audience: the hosted site that serves join.html (the QR code) and live/api.php (answers, votes, emoji).
     The deck always talks to this site, also when it runs on localhost. */
  live: { site: "https://flippedclass.sinners.be/" },

  /* ------------------------------------------------------------------ */
  sections: [

  /* ============================ INTRO ============================ */
  {
    id: "intro", type: "info", nav: "Introduction", start: 0, minutes: 3, part: 0,
    host: [1, 2, 3, 4, 5, 6],
    title: "Say It Clearly, Back It Up",
    lead: "When you learn something new, ask yourself: <b>how will I use this later?</b> Today we show you exactly where.",
    blocks: [
      { h: "Two situations you will 100% face", html: `
        <div class="two">
          <div class="card part1"><h3>Part 1 · At work</h3>
            <p>You're working in an IT company. Your team is developing a new feature for a client, but a technical problem is delaying delivery. <b>You</b> have to communicate it.</p>
            <p class="muted">Noman, Axl & Azaam · minutes 3–36</p></div>
          <div class="card part2"><h3>Part 2 · Your thesis</h3>
            <p>You're starting your bachelor's thesis: <i>The impact of AI coding assistants on debugging performance among bachelor-level IT students.</i></p>
            <p class="muted">Mohammed, Mika & Vitor · minutes 38–72</p></div>
        </div>` },
      { h: "How it works", html: `
        <ul class="steps">
          <li><b>6–9 min</b> each member explains five key terms</li>
          <li><b>10 min</b> after each part, a team game: <b>Inbox Rescue</b> and <b>Thesis Detective</b></li>
          <li><b>Points</b> on the scoreboard; the best team wins at the end</li>
        </ul>
        <p>Everything you need is inside this app. No googling. Summary notes at the end.</p>` },
    ],
  },

  /* ============================ MEMBER 1 ============================ */
  {
    id: "m1", type: "member", member: 1, nav: "1 · Starting the email", start: 3, minutes: 6, part: 1,
    title: "Starting Professional Communication",
    sub: "Writing to your manager or colleagues",
    core: "How do I start a work email so the reader knows what it is about and takes me seriously?",
    future: "Your first week on internship: emailing your supervisor, asking IT for access, introducing yourself to the team.",
    intro: `Imagine you are a manager. Every morning you get dozens of emails from employees, clients and other managers. Some are far too long, some never say what the sender wants, and some sound rude even though the sender did not mean it. Now imagine how much time you would save if everyone wrote clearly.<br><br>
      That is what professional writing is about. It is <b>not</b> about complicated words or sounding intelligent. It is about getting information across <b>clearly, efficiently and respectfully</b>. It has three main areas: <b>structure</b>, <b>professionalism</b> and <b>efficiency</b>.`,
    concepts: [
      { term: "Subject Line Clarity",
        text: `Structure starts before the email is even opened: the reader sees the <b>subject line</b> first.<br><br>
          If the subject is "Important" or "Question", the reader has no idea what the message is about. "Feedback Required by Friday" tells them straight away <b>what it is about and what is expected</b>.`,
        weak: "Subject: Important", better: "Subject: Feedback Required by Friday", keys: "topic + what is expected, specific, scannable",
        /* key frames: one per Next press, the full text above stays in the side column */
        frames: [
          { t: "Seen before it's opened", s: "The inbox shows the subject line first." },
          { t: "Vague = no idea", s: "\"Important\" or \"Question\" says nothing." },
          { t: "Topic + what is expected", s: "The reader knows what it is and what to do." },
        ],
        visual: `<div class="inbox">
          <div class="ib-bar"><b>Inbox</b><span>4 unread</span></div>
          <div class="ib-row vague"><i class="dot"></i><b>Lena K.</b><span class="subj">Important</span><em class="q">?</em></div>
          <div class="ib-row vague"><i class="dot"></i><b>Tom R.</b><span class="subj">Question</span><em class="q">?</em></div>
          <div class="ib-row vague"><i class="dot"></i><b>IT Desk</b><span class="subj">Hi</span><em class="q">?</em></div>
          <div class="ib-row good"><i class="dot"></i><b>Sam</b><span class="subj"><u class="tp">Feedback</u> <u class="ex">Required by Friday</u></span></div>
          <div class="ib-tags"><span class="tp">TOPIC</span><span class="ex">WHAT + WHEN</span></div>
        </div>` },
      { term: "Appropriate Salutations",
        text: `Professionalism means adapting to <b>who you are writing to</b>.<br><br>
          "Hi Sarah," can be perfectly fine for a colleague you work with every day. When you write to a professor for the first time, "Dear Professor Smith," is more suitable. The more distant or senior the reader, the more formal the greeting.`,
        weak: "Hey!! (to a professor you never met)", better: "Dear Professor Smith, / Hi Sarah, (colleague)", keys: "audience, formality, name",
        vis: {"type": "meter", "title": "Who is the reader?", "left": "Casual", "right": "Formal", "marks": [{"x": 30, "t": "colleague you see every day"}, {"x": 78, "t": "new or senior reader"}], "pins": [{"x": 8, "t": "Hey!!", "s": "to a professor you never met", "at": 2, "cls": "bad", "up": true}, {"x": 34, "t": "Hi Sarah,", "s": "colleague", "at": 3, "cls": "good"}, {"x": 86, "t": "Dear Professor Smith,", "s": "first contact", "at": 3, "cls": "good", "up": true}]},
        frames: [{"t": "Match the reader", "s": "The closer the reader, the more casual you can be."}, {"t": "Too casual = disrespect", "s": "\"Hey!!\" to a professor you never met."}, {"t": "Pick the right spot", "s": "Colleague: \"Hi Sarah,\". First contact: \"Dear Professor Smith,\"."}] },
      { term: "Professional Tone",
        text: `Tone also depends on your audience, and it goes wrong more often than we think. In a 2005 series of experiments on email, readers identified the intended tone correctly only <b>56%</b> of the time in one experiment, barely better than guessing (Kruger et al., 2005).<br><br>
          Why? The writer already knows how the sentence is meant to sound. The reader has no facial expression, body language or voice to go on. <b>Courtesy phrases</b> ask for the same thing without creating tension.`,
        weak: "Why haven't you sent me the report?", better: "Could you please confirm when the report will be available?", keys: "calm, neutral, respectful, courtesy phrases",
        vis: {"type": "chat", "title": "Teams · Mark (manager)", "msgs": [{"sys": "Readers guessed the intended tone only <b>56%</b> of the time (Kruger et al., 2005)", "at": 1}, {"me": true, "t": "Why haven't you sent me the report?", "time": "09:14", "react": "😠", "at": 2, "cls": "bad", "fade": 3}, {"me": true, "t": "Could you please confirm when the report will be available?", "time": "09:15", "react": "👍", "at": 3, "cls": "good"}, {"who": "Mark", "t": "Sure, it's ready by 14:00.", "time": "09:20", "at": 3, "k": 2}]},
        frames: [{"t": "Tone gets lost", "s": "No face, no voice: readers guess, often wrong."}, {"t": "Blunt = attack", "s": "A direct question reads as anger."}, {"t": "Courtesy phrases", "s": "Ask the same thing, calmly, and get a calm answer."}] },
      { term: "Purpose Statement",
        text: `Once the email is open, say <b>why you are writing</b> before anything else. This is BLUF: <b>Bottom Line Up Front</b>.<br><br>
          A simple build: paragraph 1 states the <b>purpose</b>, paragraph 2 gives the necessary <b>context</b>, the last paragraph says <b>what should happen next</b>. The reader understands faster and can answer faster.`,
        weak: "I wanted to write you about some stuff…", better: "I'm writing to ask for your feedback on the test plan by Friday.", keys: "purpose first (BLUF), context, next step",
        vis: {"type": "email", "to": "Mark (manager)", "subj": "Test plan – feedback by Friday", "parts": [{"t": "Dear Mark,", "at": 1}, {"t": "First sentence = why am I writing?", "v": "1", "cls": "hint"}, {"t": "I wanted to write you about some stuff… there are a few things going on with the project and I thought I'd let you know, anyway, so…", "v": "2", "cls": "bad"}, {"t": "I'm writing to ask for your feedback on the test plan by Friday.", "tag": "PURPOSE", "v": "3", "cls": "good"}, {"t": "The plan covers the login feature and the new payment flow.", "tag": "CONTEXT", "v": "3"}, {"t": "If it looks fine to you, we start testing on Monday.", "tag": "NEXT STEP", "v": "3"}, {"t": "Kind regards,<br>Sam", "at": 1}]},
        frames: [{"t": "Bottom line up front", "s": "The first sentence says why you write."}, {"t": "Rambling opener", "s": "\"Some stuff…\" and the reader still doesn't know why."}, {"t": "Purpose → context → next step", "s": "One short paragraph each."}] },
      { term: "Formal Language",
        text: `A common mistake: thinking professional means <b>complicated</b>. Oppenheimer (2006) found that needlessly complex vocabulary made writers seem <b>less</b> intelligent. Less is more: "due to the fact that" → "because", "at this point in time" → "now".<br><br>
          Still avoid slang and texting abbreviations, but formal must never cost clarity. Prefer the active voice ("The manager approved the request"), because it shows who did what. The goal is not to impress, it is to be understood.`,
        weak: "Due to the fact that, at this point in time, gonna, ASAP!!!", better: "Because, now, I will, by Friday 12:00", keys: "simple words, no slang, clear > complicated",
        vis: {"type": "redline", "label": "Email to the client", "tokens": [{"fix": ["Due to the fact that", "Because"], "note": "wordy"}, " the server crashed, ", {"cut": "at this point in time ", "note": "filler"}, "we ", {"fix": ["are gonna", "will"], "note": "slang"}, " miss Friday. ", {"fix": ["Pls fix ASAP!!!", "Could you check it by 12:00?"], "note": "texting"}]},
        frames: [{"t": "Clear beats complicated", "s": "Needlessly complex words made writers seem less intelligent (Oppenheimer, 2006)."}, {"t": "Spot filler and slang", "s": "Wordy phrases, \"gonna\", \"ASAP!!!\"."}, {"t": "Simple and professional", "s": "Short words, no slang, still polite."}] },
    ],
    activity: {
      name: "Would you send this?", minutes: 5,
      intro: "Three emails to a manager about the same technical problem. <b>1 min:</b> read and vote for the one you would send. <b>3 min:</b> in your team, fix <b>Email A</b>: a clear subject, the right greeting, the purpose in the first sentence, a calm tone and no slang. <b>1 min:</b> two teams read their version out loud.",
      kind: "vote",
      options: [
        { label: "Email A", html: `<p><b>Subject:</b> problem</p><p>hey,</p><p>so the thing is not working again and i dont know why. the server keeps crashing and its really annoying. we probably wont make it lol. let me know</p>` },
        { label: "Email B", html: `<p><b>Subject:</b> Login feature – test server issue, delivery at risk</p><p>Dear Mark,</p><p>I'm writing to let you know that the test server for the login feature has crashed three times today. Because of this, we cannot finish testing on schedule, and Friday's delivery is at risk.</p><p>The backend team is looking into the cause. I will update you tomorrow at 10:00.</p><p>Could you let me know whether I should inform the client today?</p><p>Kind regards,<br>Sam</p>` },
        { label: "Email C", html: `<p><b>Subject:</b> Update regarding the ongoing developments concerning several aspects of the project</p><p>Dear Sir or Madam,</p><p>I hope this email finds you well. I would like to take this opportunity to inform you about a number of matters. As you may or may not be aware, there have been certain occurrences relating to infrastructure that may have potential implications on some timelines going forward, although it is not yet entirely clear to what extent…</p>` },
      ],
      answer: `<b>Three questions for every email:</b> Does the reader understand <b>why</b> I am writing? Do they know <b>what is expected</b> of them? Did I say it <b>respectfully</b>?<br>
        <b>Best: Email B.</b> Clear subject with topic + status, right salutation, purpose in the first sentence, calm tone, a next step and a question.<br>
        <b>A</b> is too informal (no capitals, "lol", vague subject). <b>C</b> is formal but says nothing: no purpose, no facts, wrong salutation for a manager you know.<br><b>Email A, fixed:</b> <i>Subject: Test server down, Friday delivery at risk</i> · "Hi Mark, I'm writing to let you know that the test server has crashed again and we don't know the cause yet. Because of this, we may not finish testing before Friday. I will update you tomorrow at 10:00. Could you tell me if I should inform the client today? Kind regards, Sam"`,
    },
  },

  /* ============================ MEMBER 2 ============================ */
  {
    id: "m2", type: "member", member: 2, nav: "2 · Clear messages", start: 9, minutes: 8, part: 1,
    title: "Writing Messages People Can Actually Understand",
    sub: "Communicating project updates",
    core: "How do I explain a technical problem so that the reader understands it the first time and knows what to do?",
    intro: `Noman showed how to start an email the right way. But a good subject line and greeting don't help if the message itself is a wall of text. In IT this happens quickly: we know all the details, so we write all the details. The reader only wants to know <b>what is going on, what it means for them, and what they need to do.</b><br><br>
      In our scenario, the test server keeps crashing because of a bug in the payment integration, and that delays the new login feature. Before anyone tells the client, our project manager <b>Sarah</b> needs an update. She is not a developer, so "the API returns a 401" means nothing to her.`,
    future: "Weekly status updates, sprint reviews, Slack/Teams messages, and the report you write after your internship.",
    concepts: [
      { term: "Conciseness",
        text: `Conciseness means using as few words as possible <b>without losing meaning</b>. It does not mean leaving out important information.<br><br>
          Rogers and Lasky-Fink (2023) emailed a survey request to 7,002 school board members. The 127-word version got a 2.7% response rate and the 49-word version got 4.8%. Both rates are low, but the shorter email got <b>almost twice as many responses</b>.<br><br>
          Being concise also means choosing words your reader knows. In a study with 650 adults, jargon made texts feel harder to read, even when readers could look up the definitions (Shulman et al., 2020). With a non-technical reader, <b>replace</b> the term instead of only explaining it. With another developer, the exact term is often the clearest choice.<br>
          <i>To a developer:</i> "The payment API returns a 401 after the token refresh." · <i>To a manager:</i> "Payments can fail after a user's login session is renewed."`,
        weak: "I just wanted to send you a quick email in order to inform you that the release might possibly be delayed.", better: "The release will be one week late.", keys: "short, no filler, know your reader, replace jargon",
        vis: {"type": "bars", "title": "Replies to the same survey request (7,002 school board members)", "max": 6, "unit": "%", "src": "Rogers & Lasky-Fink, 2023", "bars": [{"l": "127-word email", "v": 2.7, "at": 2, "cls": "bad"}, {"l": "49-word email", "v": 4.8, "at": 3, "cls": "good"}]},
        frames: [{"t": "Does length matter?", "s": "One request, sent in a long and a short version."}, {"t": "Long: 2.7%", "s": "The 127-word email."}, {"t": "Short: 4.8%", "s": "Almost twice the replies. Cut filler, replace jargon."}] },
      { term: "Paragraph Structure",
        text: `A paragraph is a sentence or group of sentences that supports <b>one main idea</b> (University of North Carolina Writing Center, n.d.-d). In a work email, put that idea in the first sentence. If the topic changes, start a new paragraph.<br><br>
          The same logic works for the whole message. <b>BLUF</b>, "bottom line up front", means that you start with the key information and give the details after (Sehgal, 2016). A simple order for a project update is:<br>
          <b>main point → reason → status → next step.</b>`,
        weak: "The system has a bug and the deadline is tomorrow and we also need to test and the client asked for changes.", better: "We will miss tomorrow's deadline because of a bug. We still need to fix it and test it again. The client also asked for changes, which we will plan separately.", keys: "one idea per paragraph, main point first, BLUF",
        vis: {"type": "flow", "shuffle": [3, 1, 0, 2], "steps": [{"t": "Main point", "s": "We'll miss tomorrow's deadline"}, {"t": "Reason", "s": "because of a bug"}, {"t": "Status", "s": "fix + test again"}, {"t": "Next step", "s": "client changes planned separately"}]},
        frames: [{"t": "One idea per paragraph", "s": "Main idea in the first sentence."}, {"t": "All mixed up", "s": "Bug, deadline, tests and changes in one run-on."}, {"t": "BLUF order", "s": "Main point → reason → status → next step."}] },
      { term: "Active vs. Passive Voice",
        text: `In the <b>active</b> voice, the subject does the action: "The backend team is fixing the bug." In the <b>passive</b> voice, the subject receives the action: "The bug is being fixed."<br><br>
          Use active voice by default in project updates, because it shows <b>who does what</b>. Passive sentences often use more words and can be vague (University of Wisconsin-Madison Writing Center, n.d.). But passive is not wrong. It works when the person doing the action is obvious, unimportant or unknown (Purdue University Online Writing Lab, n.d.-b).<br><br>
          <i>Passive is fine:</i> "The server was restarted at 14:00." (The action matters, not the person.)`,
        weak: "It was decided that the release will be moved. (Who decided?)", better: "Sarah moved the release to next Friday.", keys: "who does what, active by default, passive on purpose",
        vis: {"type": "panels", "items": [{"tag": "ACTIVE", "t": "<b>The backend team</b> is fixing the bug.", "note": "Clear: who does what.", "at": 1, "cls": "good"}, {"tag": "PASSIVE · HIDES WHO", "t": "It was decided that the release will be moved.", "note": "Decided by whom?", "at": 2, "cls": "bad"}, {"tag": "PASSIVE · ON PURPOSE", "t": "The server was restarted at 14:00.", "note": "The action matters, not the person.", "at": 3, "cls": "ok"}]},
        frames: [{"t": "Active: who does what", "s": "The subject does the action."}, {"t": "Passive can hide it", "s": "\"It was decided…\" by whom?"}, {"t": "Passive on purpose", "s": "Fine when the actor is obvious, unimportant or unknown."}] },
      { term: "Proper Formatting",
        text: `Formatting helps the reader find the important information quickly. In a classic study of web pages, <b>79%</b> of users always scanned a new page and only <b>16%</b> read it word by word (Nielsen, 1997). In the same research, a concise version scored 58% better on usability and a scannable version 47% better.<br>
          <i>Honest note: this study is old and tested websites, not emails. A busy reader with a full inbox probably scans in a similar way.</i><br><br>
          · Put white space between paragraphs.<br>
          · Use bullet points for lists and steps.<br>
          · Use bold only for what the reader must not miss, like a deadline. If everything is bold, nothing stands out.<br>
          · In Teams or Slack, write one complete message instead of several one-line messages, and use threads to keep a topic together (Grammarly, 2024).`,
        weak: "One wall of text, or five one-line chat messages in a row", better: "Short paragraphs, bullets for steps, <b>bold</b> only for the deadline", keys: "scannable, white space, bullets, bold with a purpose",
        vis: {"type": "email", "to": "Sarah (project manager)", "subj": "Login feature – status", "parts": [{"t": "Hi Sarah,", "at": 1}, {"t": "the login bug is fixed but testing found another issue with the token refresh which we are looking at now and the client also asked about the new design which I think we can do after the release if the deadline is still Friday which I need you to confirm today because otherwise the team cannot plan the next sprint…", "v": "2", "cls": "bad"}, {"t": "Short update on the login feature:<ul><li>Login bug: fixed</li><li>Token refresh: still testing</li><li>New design: after the release</li></ul>Could you confirm the deadline <b>by today 16:00</b>?", "v": "3", "cls": "good"}, {"t": "Thanks, Sam", "at": 1}], "stickers": [{"t": "79% scan · 16% read word by word", "at": 1, "x": 58, "y": 2}]},
        frames: [{"t": "Readers scan", "s": "79% scanned a page, 16% read word by word (Nielsen, 1997)."}, {"t": "Wall of text", "s": "Nothing stands out, so the deadline gets missed."}, {"t": "Make it scannable", "s": "White space, bullets, bold only for the deadline."}] },
      { term: "Grammar and Spelling",
        text: `Mistakes can change your meaning, and they also change how people see you. In an experiment, participants formed negative perceptions of the sender of an email with spelling and grammar errors, for example about intelligence, conscientiousness and trustworthiness (Vignovic & Thompson, 2010).<br><br>
          Most of these negative perceptions became smaller when the reader knew that the sender came from another culture. Good news for us, because many of us write in English as a second or third language. But a client doesn't always know that, so <b>check your text</b>.<br><br>
          · Use a spell checker, but don't trust it blindly: it can miss a correct word in the wrong place, like "form" instead of "from".<br>
          · Check names, dates and numbers yourself.<br>
          · Read the message aloud once before you send it.`,
        weak: "As you know alot of work has been done. The fix are not finished yet.", better: "The team has done a lot of work. The fix is not finished yet.", keys: "credibility, proofread, names and dates, read aloud",
        vis: {"type": "redline", "label": "Update to the client", "tokens": ["As you know ", {"fix": ["alot", "a lot"], "note": "spelling"}, " of work has been done. The fix ", {"fix": ["are", "is"], "note": "grammar"}, " not finished yet. I'll send it ", {"fix": ["form", "from"], "note": "spell check missed it"}, " home on ", {"fix": ["Firday", "Friday"], "note": "date"}, "."]},
        frames: [{"t": "Mistakes cost credibility", "s": "Readers judged senders with errors more negatively (Vignovic & Thompson, 2010)."}, {"t": "Spot the errors", "s": "Even ones a spell checker misses, like \"form\"."}, {"t": "Check before you send", "s": "Spell check, names, dates, numbers, read it aloud."}] },
    ],
    activity: {
      name: "The 60-second rewrite", minutes: 5,
      intro: `Groups of 3–4. Rewrite this email to Sarah (project manager, not a developer).<br>
        <b>1 min</b> read it and find the main point · <b>2 min</b> cross out what Sarah doesn't need and choose the order · <b>60 s</b> write the new version, <b>max 80 words</b> · <b>1 min</b> swap with another group and score it with the checklist.`,
      kind: "rewrite",
      text: `<p><b>Subject:</b> Update</p>
        <p>Hi Sarah, I just wanted to send you a quick email in order to give you an update with regards to the current status of the login feature that we have been working on. As you know alot of work has been done by the team and the UI is basically finished. However during regression testing it was noticed that the payment API is returning a 401 after the token refresh, which is probably due to a race condition in the auth middleware, and this has been looked at by the backend team since Tuesday. The fix are not finished yet and it also needs to be tested again. So it might possibly be the case that Friday will not be feasible and the release would maybe have to be moved to next Friday. The client has not been informed yet. It would be good if a decision could be made about this before tomorrow 12:00. Let me know what you think!</p>
        <p class="muted">162 words</p>`,
      checklist: ["The delay is in the first two sentences", "Maximum 80 words, no filler", "A non-technical manager understands every word", "One idea per paragraph, easy to scan", "It is clear who does what", "No spelling or grammar mistakes"],
      answer: `<p><b>Subject:</b> Login feature: new release date needs your approval</p>
        <p>Hi Sarah,</p>
        <p>The login feature will not be ready this Friday. We propose next Friday as the new release date.</p>
        <p><b>Reason:</b> we found a bug that can make payments fail after a user's login session is renewed.</p>
        <p><b>Status:</b> the screens are finished. The backend team is working on the fix, and then we need to test it again.</p>
        <p><b>Next step:</b> could you approve the new date by <b>tomorrow 12:00</b>? Then we can inform the client.</p>
        <p>Kind regards,<br>[First name] [Last name]</p>
        <p class="muted">75 words without the sign-off</p>`,
      point: `The main point moved from the end to the first sentence. The jargon is gone, but the problem is still explained. "It was noticed" became "we found". The two language mistakes ("alot", "the fix are") are fixed. The message is less than half as long, and Sarah knows exactly what to do.`,
      discuss: ["What did you delete first? Was there anything you were afraid to delete?", "What would you add back if the reader was a backend developer?"],
      bridge: `Sarah now understands the problem and approves the new date. But the client still doesn't know. <b>How do you tell someone bad news without losing their trust?</b>`,
      /* Email checker: a team types its rewrite and the app checks it live (see CHECKS in js/app.js). */
      checker: { reader: "Sarah (project manager, not a developer)", maxWords: 80,
        checks: ["early", "words", "filler", "jargon", "passive", "spelling", "paragraphs", "ask"] },
    },
  },

  /* ============================ MEMBER 3 ============================ */
  {
    id: "m3", type: "member", member: 3, nav: "3 · Difficult conversations", start: 17, minutes: 9, part: 1,
    title: "Handling Difficult Workplace Conversations",
    sub: "Managing clients and professional relationships",
    core: "How do I say something hard at work without losing the trust of the person I'm writing to?",
    intro: `Noman showed how to start an email the right way, Axl showed how to make it clear and short. But what if the news inside the email is bad? The deadline is missed, the client is angry, or your colleague is not answering for three days. Most people don't mess up here because they can't write. They mess up because they <b>panic, wait too long, or get defensive</b> and blame someone.<br><br>
      Most of us go on internship next semester, and as an intern you will 100% have to write one of these emails. Probably in your first month. In our scenario the team is building a new feature for a client, but a technical problem is delaying the delivery. Now somebody has to tell the client. <b>That somebody is you.</b>`,
    future: "Your internship: telling your supervisor you're behind, chasing a colleague for input, answering a client complaint.",
    concepts: [
      { term: "Politeness & Courtesy Phrases",
        text: `Words that show respect and soften a message, like "could you", "thank you", "I appreciate", "when you have a moment". Brown and Levinson (1987) explain it with the idea of <b>face</b>: everyone has a public self-image they want to protect. A request or bad news threatens that face, and politeness is how we soften the hit. Researchers still use their theory to study real workplace emails, for example requests from employees to their boss.<br><br>But too much politeness is also a problem. If the email is full of "sorry sorry" and "if it's not too much trouble", the actual message gets lost. <b>Polite, not fake.</b><br><br>With a client: "I understand this is frustrating" works better than the generic "Sorry for any inconvenience."`,
        weak: "Send me the logs.", better: "Could you send me the server logs from yesterday? Thanks a lot.", keys: "face, softening, respect, tone, don't overdo it",
        vis: {"type": "redline", "label": "Teams message to a colleague", "tokens": [{"fix": ["Send me the logs.", "Could you send me the server logs from yesterday? Thanks a lot!"], "note": "sounds like an order"}, " ", {"cut": "Sorry sorry, if it's not too much trouble, only if you have time…", "note": "too much"}]},
        frames: [{"t": "Protect the reader's face", "s": "Requests can threaten self-image (Brown & Levinson, 1987)."}, {"t": "Order or grovel?", "s": "Too blunt, or so much \"sorry\" the message is lost."}, {"t": "Polite, not fake", "s": "Soften the ask, then say it clearly."}] },
      { term: "Clear Call to Action",
        text: `The call to action tells the reader exactly <b>what</b> you need from them, <b>who</b> should do it and <b>by when</b>. If action is needed, say it already in the first paragraph, and then explain the reasons after (Penn State College of Earth and Mineral Sciences, n.d.). Repeat it at the end so it's the last thing they read (Boise State University Writing Center, 2023). <b>One email, one main ask.</b>`,
        weak: "Let me know what you think.", better: "Could you confirm by Thursday 12:00 if we can move the release to 15 January?", keys: "what, who, by when, one ask per email, first and last paragraph",
        vis: {"type": "check", "title": "Does the reader know…", "items": ["WHAT to do", "WHO should do it", "BY WHEN", "One main ask"], "fail": [0, 1, 2], "weak": "Let me know what you think.", "better": "Mark, could you confirm by Thursday 12:00 if we can move the release to 15 January?"},
        frames: [{"t": "What, who, by when", "s": "Tell the reader exactly what you need."}, {"t": "Vague ask", "s": "\"Let me know what you think\" fails the checklist."}, {"t": "One clear ask", "s": "Say it first, repeat it at the end."}] },
      { term: "Email Signature",
        text: `The block at the end with your name, role, company and contact details. It tells the reader who you are and how to reach you, especially a client who never met you. A typical signature block has name, job title, company name, website, phone number and email (Oklahoma State University Spears School of Business, n.d.). Keep it clean, no quotes, no big images, because a cluttered signature can hurt your credibility and break on mobile (Robert Half, n.d.).<br><br>In a 2026 survey of 2,000 adults in the UK and US, 23% said a professional, branded signature makes an email feel more trustworthy, and 29% of Gen Z and Millennials (Exclaimer, 2026). <i>Honest note: Exclaimer sells email signatures, so they have an interest in this result.</i><br><br><b>Example for an intern:</b><br><code>[First name] [Last name]<br>IT Intern, Development Team<br>[Company] | [phone] | name@company.com</code>`,
        weak: "~~ Live, laugh, code ~~ 🌈 (+ 3 big logos)", better: "Name · IT Intern, Development Team · Company | phone", keys: "identity, trust, contact details, clean, consistent",
        vis: {"type": "email", "to": "New client", "subj": "Introduction – your new IT contact", "parts": [{"t": "Dear Ms Jansen,<br>I'm your new contact for the login project. I'll send the first update on Friday.", "at": 1}, {"t": "Kind regards,", "at": 1}, {"t": "~~ Live, laugh, code ~~ 🌈<br>[LOGO] [LOGO] [BIG LOGO]<br><i>\"Code is poetry\"</i>", "v": "2", "cls": "bad"}, {"t": "<code>Sam Jansen<br>IT Intern, Development Team<br>Company | +31 6 1234 5678 | sam@company.com</code>", "v": "3", "cls": "good"}], "stickers": [{"t": "23% trust a professional signature more", "at": 3, "x": 60, "y": 4, "cls": "good"}]},
        frames: [{"t": "Who you are, how to reach you", "s": "Name, role, company, contact details."}, {"t": "Clutter", "s": "Quotes, emojis and logos hurt credibility and break on mobile."}, {"t": "Clean and consistent", "s": "23% say it feels more trustworthy (Exclaimer, 2026)."}] },
      { term: "Responding Promptly and Appropriately",
        text: `<b>Promptly</b> means don't leave people waiting without any signal. Purdue's Writing Lab says to answer an email in about the same time you would return a phone call (Purdue University Online Writing Lab, n.d.-c). Tyler and Tang (2003) found that people read the response time itself as a message: when the reply is late they start to think something went wrong.<br><br>But prompt doesn't mean instant. Giurge and Bohns (2021) did eight experiments with 4,004 people and found that receivers overestimate how fast the sender expects an answer: the <b>email urgency bias</b>. Easy fix: the sender writes the deadline in the email.<br><br><b>Appropriately</b> means the right reply in the right channel. If you can't answer fully yet, send a short acknowledgement. If it's urgent or emotional, call or meet, don't only email.`,
        weak: "(silence for 4 days)", better: "Got it, I'm checking with the team and will come back to you by Friday.", keys: "acknowledge, time frame, urgency bias, right channel",
        vis: {"type": "timeline", "days": ["Mon", "Tue", "Wed", "Thu", "Fri"], "points": [{"x": 2, "time": "Mon 09:00", "t": "Client: \"Is the login fixed?\"", "at": 1, "up": true}, {"x": 12, "time": "Mon 09:30", "t": "\"Got it, checking with the team. Answer by Friday.\"", "at": 3, "cls": "good"}, {"x": 96, "time": "Fri", "t": "Full answer sent", "at": 3, "cls": "good", "up": true}], "spans": [{"from": 4, "to": 75, "t": "😟 silence… did something go wrong?", "at": 2, "cls": "bad"}]},
        frames: [{"t": "Response time is a message", "s": "People read a late reply as a problem (Tyler & Tang, 2003)."}, {"t": "Silence", "s": "Days without any signal."}, {"t": "Acknowledge + time frame", "s": "Short reply now, full answer by a date. Urgent? Call."}] },
      { term: "Handling Sensitive Topics with Tact",
        text: `Tact is saying something hard in a way that the other person can still hear it. In IT the classic example is a delay. The <b>TECH</b> framework (Onuoha, 2026):<br>
          <b>T – Timely:</b> share the bad news as soon as you know, don't wait out of fear<br>
          <b>E – Empathetic:</b> think about how the other person will feel<br>
          <b>C – Clear:</b> say the main message directly and explain why<br>
          <b>H – Honest:</b> take responsibility for what was in your control, no blaming<br><br>
          Zehnder (2015) adds: tell the client when it becomes clear the deadline <i>might</i> slip, not after it's already missed, and always bring a plan or alternative together with the problem.<br><br>Watch out for hiding in passive voice: "mistakes were made" sounds like nobody is responsible (callback to Axl).`,
        weak: "Mistakes were made by the backend team, so the delivery is late.", better: "We found a bug and will miss Friday. Our plan: fix it this week and deliver on 21 November.", keys: "TECH, early, own it, bring a solution, no blame",
        vis: {"type": "chat", "title": "Email thread · Client", "msgs": [{"sys": "<b>TECH</b> · Timely · Empathetic · Clear · Honest", "at": 1}, {"me": true, "t": "Mistakes were made by the backend team, so the delivery is late.", "react": "😤", "at": 2, "cls": "bad", "fade": 3}, {"me": true, "t": "We found a bug and will miss Friday. Our plan: fix it this week and deliver on 21 November.", "react": "🙏", "at": 3, "cls": "good"}, {"who": "Client", "t": "Thanks for telling us early.", "at": 3}]},
        frames: [{"t": "TECH", "s": "Timely, Empathetic, Clear, Honest (Onuoha, 2026)."}, {"t": "Blame in passive voice", "s": "\"Mistakes were made by…\""}, {"t": "Own it + bring a plan", "s": "Tell early, take responsibility, offer a solution."}] },
    ],
    activity: {
      name: "Deliver the bad news", minutes: 5,
      intro: "Groups of 3–4. Each group gets one card and has <b>3 minutes</b> to write the email. Then swap with a neighbour group and score it with the checklist (<b>2 minutes</b>).",
      kind: "cards",
      cards: [
        { label: "Card A · The unhappy client", html: `You work at the IT company. The new login feature for the client was promised for this Friday. A bug in the payment integration means it will be one week late. The client already emailed yesterday asking <i>"Is everything on track?"</i> <b>Write the reply.</b>` },
        { label: "Card B · The silent colleague", html: `You need the API documentation from Daan in the backend team to fix the bug. You asked him on Monday. It's now Thursday, no answer, and the client deadline depends on it. <b>Write the follow-up.</b>` },
      ],
      checker: { reader: "the client (Card A) or Daan (Card B)",
        checks: ["early", "sorry", "blame", "aggressive", "ask", "plan", "signature", "spelling"] },
      checklist: ["Polite but not over-apologising", "Clear call to action: what, who, by when", "Bad news early in the email, not hidden at the bottom", "Owns it, no blaming another team or person", "Brings a plan or next step", "Professional signature"],
      answers: [
        { label: "Model answer · Card A", html: `<p><b>Subject:</b> Login feature: new delivery date 21 November</p><p>Dear Ms. Jansen,</p><p>Thank you for checking in. I have to let you know that the login feature will not be ready this Friday. During testing we found a bug in the payment integration, and we don't want to deliver something that could fail for your users.</p><p>I understand this affects your planning, and I'm sorry for that. Our plan is to fix and test the bug this week and deliver on Friday 21 November. I'll send you a short progress update on Wednesday.</p><p>Could you let me know by Monday if the new date works for you, or if we should plan a short call to discuss it?</p><p>Kind regards,<br>[First name] [Last name]<br>IT Intern, Development Team<br>[Company] | [phone]</p>`,
          point: "The bad news is in the second sentence, the reason is short, \"we\" owns it, there's a plan with a date, and a clear question at the end." },
        { label: "Model answer · Card B", html: `<p><b>Subject:</b> Follow-up: API documentation needed by Friday 12:00</p><p>Hi Daan,</p><p>I'm following up on my message from Monday about the API documentation for the payment service. I know the backend team is busy this week.</p><p>We need it to fix the bug that is blocking the client delivery. Could you send it, or tell me who else has it, by Friday 12:00?</p><p>If it's easier, I can come by your desk tomorrow morning for 10 minutes.</p><p>Thanks a lot,<br>[First name]</p>`,
          point: "No \"as I already said\" (passive-aggressive), it shows understanding, gives the reason and a deadline, and offers a different channel." },
      ],
    },
  },

  /* ===================== GAME 1 · INBOX RESCUE ===================== */
  /* type "game": an intro slide (blocks) + one slide per round. Each member hosts their own round.
     kind "rescue": teams rewrite a bad message; `from` reuses checklist / checker / text / answer of that
     member's activity when the round does not set them itself. */
  {
    id: "game1", type: "game", nav: "Game · Inbox Rescue", start: 26, minutes: 10, part: 1,
    host: [1, 2, 3],
    title: "Inbox Rescue",
    lead: "Friday at the IT company: the client's login feature is late, and three messages went wrong. <b>Your team rescues them.</b>",
    blocks: [
      { h: "How to play", html: `<ol class="steps">
        <li>Three rounds, one bad message per round.</li>
        <li><b>Scan the QR code</b> once and join your team.</li>
        <li><b>2 minutes:</b> rewrite the message on your phone and press Send. You can improve it and send again.</li>
        <li><b>1 minute:</b> we show the best email of each team and reveal the model answer.</li>
      </ol>` },
      { h: "Points", html: `<ul class="steps">
        <li>The email checker rates every email. The <b>best email of each team</b> counts: 1 point per check passed.</li>
        <li>No phone? Write on paper and read it out: 1 point per item on the checklist.</li>
      </ul>` },
    ],
    rounds: [
      { host: 1, kind: "rescue", from: "m1", minutes: 2,
        name: "Round 1 · The email to your manager",
        task: "Mark (your manager) needs to know the test server keeps crashing. Rewrite this so you would actually send it.",
        text: `<p><b>Subject:</b> problem</p><p>hey,</p><p>so the thing is not working again and i dont know why. the server keeps crashing and its really annoying. we probably wont make it lol. let me know</p>`,
        checklist: ["Subject says topic + status", "Right greeting for your manager", "Purpose in the first sentence", "Formal language: no slang, capitals and punctuation right", "A next step and a clear question"],
        checker: { reader: "Mark, your manager", checks: ["early", "filler", "spelling", "aggressive", "ask", "signature"] },
        answer: `<p><b>Subject:</b> Test server down, Friday delivery at risk</p><p>Hi Mark,</p><p>I'm writing to let you know that the test server has crashed again and we don't know the cause yet. Because of this, we may not finish testing before Friday.</p><p>I will update you tomorrow at 10:00. Could you tell me if I should inform the client today?</p><p>Kind regards,<br>Sam</p>` },
      { host: 2, kind: "rescue", from: "m2", minutes: 2,
        name: "Round 2 · The status update",
        task: "Sarah (project manager, not a developer) asked for a status update. Make it short and clear: she reads it on her phone between meetings." },
      { host: 3, kind: "rescue", from: "m3", minutes: 2,
        name: "Round 3 · The reply to the client",
        task: "The client asked: <i>\"Is everything on track for Friday?\"</i> A colleague drafted this reply. Fix it before it goes out. The facts: a payment bug, the login feature will be one week late (new date: 21 November).",
        text: `<p><b>Subject:</b> Re: Is everything on track?</p><p>Hi,</p><p>Sorry sorry!! So there was a bug in the payment thing which the backend team didn't tell us about, so that's not our fault. Mistakes were made. It's probably going to be late, maybe a week or so. We'll see.</p><p>Thx</p>`,
        answer: `<p><b>Subject:</b> Login feature: new delivery date 21 November</p><p>Dear Ms. Jansen,</p><p>Thank you for checking in. I have to let you know that the login feature will not be ready this Friday. During testing we found a bug in the payment integration, and we don't want to deliver something that could fail for your users.</p><p>I understand this affects your planning, and I'm sorry for that. Our plan is to fix and test the bug this week and deliver on Friday 21 November. I'll send you a short progress update on Wednesday.</p><p>Could you let me know by Monday if the new date works for you?</p><p>Kind regards,<br>[First name] [Last name]<br>IT Intern, Development Team</p>` },
    ],
  },

  /* ============================ BRIDGE ============================ */
  {
    id: "bridge", type: "info", nav: "Bridge → Thesis", start: 36, minutes: 2, part: 2,
    host: [3, 4],
    title: "From the office to your thesis",
    lead: "In the workplace, you need to communicate your ideas clearly so people understand them and can act on them. In academic writing, clarity is equally important, but you're also expected to show <b>how you reached your conclusions and what evidence supports them.</b>",
    blocks: [
      { h: "Same skills, different context", html: `<table class="tbl">
        <tr><th>Professional communication</th><th>Bachelor's thesis</th></tr>
        <tr><td>Communicating the purpose of an email</td><td>Defining a research question</td></tr>
        <tr><td>Structuring a project update</td><td>Structuring academic arguments</td></tr>
        <tr><td>Making claims accurately to a manager</td><td>Supporting claims with evidence</td></tr>
        <tr><td>Adapting tone to clients and colleagues</td><td>Maintaining a formal academic tone</td></tr>
        <tr><td>Proposing clear next steps</td><td>Explaining conclusions and implications</td></tr>
      </table>` },
      { h: "Our example thesis for all of Part 2", html: `<div class="card part2"><p class="big"><i>The impact of AI coding assistants on debugging performance among bachelor-level IT students.</i></p></div>` },
    ],
  },

  /* ============================ MEMBER 4 ============================ */
  {
    id: "m4", type: "member", member: 4, nav: "4 · Planning the thesis", start: 38, minutes: 6, part: 2,
    title: "Planning and Structuring Your Bachelor's Thesis",
    sub: "From a vague idea to a researchable question",
    core: "How do I turn an IT topic I like into a thesis I can actually research and structure?",
    future: "Your thesis proposal, your graduation project plan, and any research or innovation project at work.",
    concepts: [
      { term: "Research Question / Hypothesis",
        text: `To find meaningful insights you follow the pathway: <b>Research Question → Objective → Hypothesis → Conclusions.</b><br><br>
          <b>FINER</b> helps you pick the right question:<br>
          <b>F</b>easible – realistic with your time and resources · <b>I</b>nteresting – to you and others · <b>N</b>ovel – addresses a current problem · <b>E</b>thical – law-abiding and fair · <b>R</b>elevant – useful to the field.<br><br>
          <b>Types of research questions:</b> <i>Relational</i> (how two variables relate), <i>Causal</i> (effect of changing one variable on another), <i>Evaluative</i> (how effective a product/policy/technology is), <i>Normative</i> (what is good or preferable, based on values).<br><br>
          A <b>hypothesis</b> is a testable prediction of what your research will find, based on existing knowledge. Steps: ask a focused question → do preliminary research → formulate what you expect → refine it to be specific and testable. Phrase it as <i>if–then</i>, <i>relationship/effect</i>, or <i>comparison</i>, and write a <b>null hypothesis (H0)</b> and an <b>alternative hypothesis (H1)</b>.`,
        weak: "AI in IT", better: "RQ: Do AI coding assistants reduce the time bachelor IT students need to fix bugs?<br>H1: Students with an assistant fix bugs faster. H0: There is no difference.", keys: "FINER, relational / causal / evaluative / normative, H0 vs H1, testable",
        vis: {"type": "funnel", "layers": [{"l": "TOPIC", "t": "AI in IT", "at": 1, "cls": "bad"}, {"l": "NARROWED WITH FINER", "t": "AI coding assistants and debugging by bachelor IT students", "at": 2}, {"l": "RESEARCH QUESTION", "t": "Do AI coding assistants reduce the time bachelor IT students need to fix bugs?", "at": 2}, {"l": "HYPOTHESES", "t": "H1: faster with an assistant · H0: no difference", "at": 3, "cls": "good"}]},
        frames: [{"t": "Start from a topic", "s": "\"AI in IT\" is a topic, not a question."}, {"t": "Narrow it with FINER", "s": "Feasible, Interesting, Novel, Ethical, Relevant."}, {"t": "Testable H1 and H0", "s": "Predict an effect, and its \"no difference\" version."}] },
      { term: "Thesis Statement",
        text: `A thesis statement is a clear, concise sentence that expresses the main idea or argument of your paper, so you stay focused and logical while writing. It tells your reader whether you will argue, explain or analyse.<br><br>A strong thesis statement is: <b>Clear · Specific · Arguable · Focused.</b>`,
        weak: "AI is important for programming.", better: "AI coding assistants reduce debugging time for bachelor IT students, but may lower their understanding of the fixes they apply.", keys: "clear, specific, arguable, focused, one sentence",
        vis: {"type": "check", "title": "A strong thesis statement is", "items": ["Clear", "Specific", "Arguable", "Focused"], "fail": [1, 2, 3], "weak": "AI is important for programming.", "better": "AI coding assistants reduce debugging time for bachelor IT students, but may lower their understanding of the fixes they apply."},
        frames: [{"t": "Your argument in one sentence", "s": "It keeps you focused while writing."}, {"t": "Too vague to argue", "s": "\"AI is important…\" Nobody disagrees."}, {"t": "Passes all four", "s": "Who, what effect, and the tension."}] },
      { term: "Literature Review",
        text: `A literature review discusses published information in a subject area. It is not just a summary: it has an organising pattern and combines <b>summary and synthesis</b>.<br><br>
          <b>Before writing:</b> clarify the requirements · find model reviews · narrow your topic · check that sources are current.<br>
          <b>Strategies:</b> find a focus (common themes or issues) · tell the reader that focus · plan the organisation.<br>
          <b>Writing & revising:</b> use evidence · be selective · use quotes sparingly · summarise <i>and</i> synthesise · keep your own voice · revise.`,
        weak: "Source 1 says… Source 2 says… Source 3 says…", better: "Three studies found faster debugging with AI (theme 1), but two report weaker code understanding (theme 2).", keys: "themes, synthesis, current sources, own voice",
        vis: {"type": "sort", "cols": [{"l": "Source by source", "v": "2", "cls": "bad"}, {"l": "Theme 1 · faster debugging", "v": "3", "cls": "good"}, {"l": "Theme 2 · weaker understanding", "v": "3", "cls": "good"}], "items": [{"t": "Study A: faster fixes", "c": [-1, 0, 1]}, {"t": "Study B: weaker explanations", "c": [-1, 0, 2]}, {"t": "Study C: faster fixes", "c": [-1, 0, 1]}, {"t": "Study D: weaker explanations", "c": [-1, 0, 2]}, {"t": "Study E: faster fixes", "c": [-1, 0, 1]}]},
        frames: [{"t": "A pile of sources", "s": "A review needs an organising pattern."}, {"t": "Source by source", "s": "\"Source 1 says… Source 2 says…\" is a list."}, {"t": "Organise by themes", "s": "Show where studies agree and where they differ."}] },
      { term: "Formal Academic Tone",
        text: `Academic tone is formal rather than conversational, uses precise wording and specific facts, and avoids opinionated, emotional or flowery words.<br><br>
          <b>Six rules:</b><br>
          1. Avoid conversational words (really, very, basically, a lot, stuff)<br>
          2. Avoid public-speaking language ("let me explain", "as we have seen")<br>
          3. Avoid generalisations and clichés<br>
          4. Avoid writing "you" – use a specific group or "people"<br>
          5. Avoid value judgements (bad, good, wrong, crazy)<br>
          6. Avoid informal adjectives (amazing, fantastic, incredible)`,
        weak: "Basically, AI tools are amazing and you can fix bugs really fast.", better: "In this sample, students using an AI assistant fixed the bug on average three minutes faster.", keys: "formal, precise, no 'you', no value judgements",
        vis: {"type": "redline", "label": "Thesis, chapter 4", "tokens": [{"cut": "Basically, ", "note": "conversational"}, {"fix": ["AI tools are amazing and you", "In this sample, students using an AI assistant"], "note": "judgement + 'you'"}, " ", {"fix": ["can fix bugs really fast.", "fixed the bug on average three minutes faster."], "note": "vague"}]},
        frames: [{"t": "Formal and precise", "s": "Specific facts, no emotional or flowery words."}, {"t": "Spot the casual words", "s": "basically, amazing, you, really."}, {"t": "Facts, not feelings", "s": "Name the group, give the number."}] },
      { term: "Structure (Introduction, Body, Conclusion)",
        text: `<table class="tbl"><tr><th>Section</th><th>Function</th><th>Common error</th></tr>
          <tr><td>Opening</td><td>Contextualise topic, establish direction</td><td>Overly broad or vague background</td></tr>
          <tr><td>Body</td><td>Develop and support analytical claims</td><td>Description without critical engagement</td></tr>
          <tr><td>Closing</td><td>Synthesise argument, reinforce position</td><td>Introducing new ideas or evidence</td></tr></table>
          <b>A good paragraph</b> makes a clear claim, explains its relevance, supports it with evidence, and links back to the overall argument.<br><br>
          <b>Formatting:</b> consistent fonts, spacing and margins · good structure improves critical thinking · avoid inconsistent paragraphs and too many quotes · follow your programme's guidelines · plan format and content together.`,
        weak: "Random order: results, then some background, then method.", better: "Intro → Literature → Method → Results → Discussion → Conclusion", keys: "intro / body / conclusion, paragraph = claim + evidence + link",
        vis: {"type": "flow", "shuffle": [3, 1, 2, 0, 5, 4], "steps": [{"t": "Intro"}, {"t": "Literature"}, {"t": "Method"}, {"t": "Results"}, {"t": "Discussion"}, {"t": "Conclusion"}]},
        frames: [{"t": "Open → body → close", "s": "Context first, then claims, then synthesis."}, {"t": "Random order", "s": "Results before the method loses the reader."}, {"t": "Thesis order", "s": "Each paragraph: claim + evidence + link."}] },
    ],
    activity: {
      name: "The Thesis Topic Challenge", minutes: 5,
      intro: "Three possible thesis topics. As a team:",
      kind: "topics",
      tasks: ["Identify which topic is <b>most suitable</b> (use FINER).", "Rewrite one of the weaker topics into a <b>researchable question</b>.", "Propose a possible <b>thesis statement</b>.", "Say what you would need to investigate in your <b>literature review</b>."],
      options: [
        { label: "Topic 1", html: "The Use of Artificial Intelligence in IT." },
        { label: "Topic 2", html: "The Impact of AI Coding Assistants on Debugging Performance Among IT Students." },
        { label: "Topic 3", html: "Why AI Is Better Than Traditional Programming." },
      ],
      answer: `<b>Most suitable: Topic 2</b> – specific population, measurable outcome (debugging performance), feasible in a lab.<br>
        <b>Topic 1</b> is far too broad (not feasible). <b>Topic 3</b> is a value judgement that assumes the answer (not neutral, not testable).<br><br>
        <b>Rewrite of Topic 3:</b> "How does using an AI coding assistant affect the time and accuracy with which second-year IT students complete programming tasks, compared with traditional programming?"<br>
        <b>Possible thesis statement:</b> "AI coding assistants reduce debugging time for bachelor IT students, but this benefit depends on the student's prior experience."<br>
        <b>Literature review:</b> existing studies on AI assistants and productivity, how debugging performance is measured, effects on learning/understanding, and student experience level.`,
    },
  },

  /* ============================ MEMBER 5 ============================ */
  {
    id: "m5", type: "member", member: 5, nav: "5 · Evidence & integrity", start: 44, minutes: 9, part: 2,
    title: "Research, Evidence and Academic Integrity",
    sub: "Building a credible argument without plagiarism",
    core: "How do I use other people's research to make my thesis stronger, without copying it?",
    intro: `Mohammed showed how to plan a thesis: a research question, a thesis statement and a literature review. Now you have to fill that plan with other people's research. In our example thesis about AI coding assistants, almost everything you know at the start comes from someone else.<br><br>This is where many students go wrong. They copy good sentences into their notes, and three weeks later they no longer know which sentence was their own. Or they only summarise: "study A says…, study B says…". <b>Sources should make your argument stronger, not your plagiarism risk bigger.</b>`,
    future: "Every report you hand in, your internship report, and citing documentation or benchmarks at work.",
    concepts: [
      { term: "Use of Evidence & Citations",
        text: `Evidence turns an opinion into an argument: data, study results and expert sources. In a thesis, <b>every claim that is not common knowledge and not your own result needs a citation.</b><br><br>
          Not every source is good evidence. Check each one with the <b>CRAAP test</b> (Meriam Library, 2010):<br>
          <b>C – Currency:</b> is it recent? With AI tools, a study from 2019 is already old.<br>
          <b>R – Relevance:</b> does it fit your research question?<br>
          <b>A – Authority:</b> who wrote it, and are they an expert?<br>
          <b>A – Accuracy:</b> is it peer-reviewed, and can you check the data?<br>
          <b>P – Purpose:</b> does someone want to sell you something? (Remember the email signature survey from Azaam.)<br><br>
          Then don't just drop the evidence in: <b>introduce it, give it, and explain what it shows</b> for your claim. Evidence never speaks for itself (University of North Carolina Writing Center, n.d.-b).`,
        weak: "Studies show AI is better.", better: "Students using an assistant fixed bugs 12% faster (Lee & Park, 2024), which suggests the tool saves time on simple errors.", keys: "CRAAP test, cite every borrowed claim, introduce + give + explain",
        vis: {"type": "check", "title": "CRAAP test (Meriam Library, 2010)", "items": ["Currency", "Relevance", "Authority", "Accuracy", "Purpose"], "fail": [0, 1, 2, 3, 4], "weak": "\"Studies show AI is better.\" (no source)", "better": "Students using an assistant fixed bugs 12% faster (Lee & Park, 2024), which suggests the tool saves time on simple errors."},
        frames: [{"t": "Check every source", "s": "Current, relevant, expert, accurate, no hidden purpose?"}, {"t": "Unsourced claims fail", "s": "\"Studies show…\" Which studies?"}, {"t": "Introduce, give, explain", "s": "Say what the evidence shows for your claim."}] },
      { term: "Paraphrasing vs. Quoting",
        text: `<b>Quoting</b> means using the exact words in quotation marks, with author, year and page: (Lee & Park, 2024, p. 12). <b>Paraphrasing</b> means giving the same idea in your own words <i>and</i> your own sentence structure, still with a citation.<br><br>
          APA advises you to paraphrase most of the time. Quote only when the exact words matter, for example a definition or a sentence the author said very well (American Psychological Association [APA], n.d.-c). For a paraphrase a page number is not required, but it is encouraged (APA, n.d.-b).<br><br>
          <b>Trap: patchwriting.</b> You keep the original sentence and only swap a few words for synonyms (Howard, 1995). That is not a paraphrase.<br><br>
          <b>Quick method:</b> read the passage, close it, write the idea from memory, then compare it with the original and add the citation.`,
        weak: "Changing a few words of the original and calling it your own", better: "New words + new sentence structure + citation; quote only when the exact words matter", keys: "own words, own structure, patchwriting, still cite",
        vis: {"type": "panels", "items": [{"tag": "ORIGINAL", "t": "\"Short emails receive more replies because readers can process them quickly.\"", "note": "Quote only if the exact words matter (+ page).", "at": 1}, {"tag": "PATCHWRITING", "t": "<mark>Brief</mark> emails <mark>get</mark> more replies because readers can process them <mark>fast</mark>.", "note": "Same structure, swapped synonyms.", "at": 2, "cls": "bad"}, {"tag": "PARAPHRASE", "t": "Readers answer shorter messages more often, because these take less time to read (Author, Year).", "note": "Own words, own structure, still cited.", "at": 3, "cls": "good"}]},
        frames: [{"t": "Paraphrase most of the time", "s": "Quote only when the exact words matter (APA)."}, {"t": "Patchwriting", "s": "Swapping a few synonyms is not a paraphrase."}, {"t": "Read, close, write, compare", "s": "Write it from memory, then add the citation."}] },
      { term: "Avoiding Plagiarism",
        text: `Plagiarism is presenting someone else's words, ideas, data or images as your own, <b>also when you don't mean to</b>. Common forms: copy-paste without a source, patchwriting, using a figure without credit, reusing your own old assignment, and handing in AI-generated text as your own.<br><br>
          Howard (1995) argues that patchwriting is often a learning stage, not cheating. In a thesis it still counts as plagiarism, so a good intention doesn't save you. Most of it starts with sloppy notes.<br><br>
          <b>How to prevent it:</b><br>
          · Write the source next to every note while you read.<br>
          · Put copied sentences in quotation marks in your notes too.<br>
          · Cite while you write, not at the end.<br>
          · <b>AI tools:</b> follow your school's rules. If you use AI output, say how you used it and cite the tool, for example (OpenAI, 2025), as the APA Style team explains (McAdoo, 2023).`,
        weak: "Copy-paste a paragraph without a source", better: "Paraphrase, cite, and keep track of every source while you read", keys: "credit ideas, notes with sources, cite while writing, AI tools count too",
        vis: {"type": "sort", "cols": [{"l": "✗ Plagiarism", "at": 2, "cls": "bad"}, {"l": "✓ Prevention", "at": 3, "cls": "good"}], "items": [{"t": "Copy-paste, no source", "c": [-1, 0], "cls": "bad"}, {"t": "Swap a few words", "c": [-1, 0], "cls": "bad"}, {"t": "Figure without credit", "c": [-1, 0], "cls": "bad"}, {"t": "Reuse my old assignment", "c": [-1, 0], "cls": "bad"}, {"t": "AI text as my own", "c": [-1, 0], "cls": "bad"}, {"t": "Source next to every note", "c": [null, null, 1], "cls": "good"}, {"t": "Quote marks in my notes", "c": [null, null, 1], "cls": "good"}, {"t": "Cite while writing", "c": [null, null, 1], "cls": "good"}, {"t": "Say how I used AI", "c": [null, null, 1], "cls": "good"}]},
        frames: [{"t": "What counts?", "s": "Someone else's words, ideas, data or images."}, {"t": "All of it, even by accident", "s": "Good intentions don't save you."}, {"t": "Track sources as you read", "s": "Most plagiarism starts with sloppy notes."}] },
      { term: "Critical Analysis vs. Summary",
        text: `A <b>summary</b> tells what a source says. <b>Critical analysis</b> tells how strong the source is and what it means for your thesis. You need both, but a literature review that only summarises is a list, not an argument (callback to Mohammed).<br><br>
          <b>Three questions for every source:</b><br>
          1. What did they find?<br>
          2. How did they find it? Sample size, which students, which bugs, and how it was measured.<br>
          3. So what? How much can I trust it, and what does it mean for my research question?<br><br>
          Analysis also means comparing sources: where do they agree, where do they disagree, and why (University of North Carolina Writing Center, n.d.-c)?<br>
          <b>Words that show analysis:</b> <i>however, this suggests, a limitation is, in contrast to, this supports.</i>`,
        weak: "Lee and Park found that students were faster.", better: "Lee and Park found that students were faster, but they tested only 20 students on easy bugs, so the result may not hold for complex code.", keys: "what, how, so what, compare sources",
        vis: {"type": "meter", "title": "From summary to analysis", "left": "Summary", "right": "Critical analysis", "marks": [{"x": 8, "t": "What?", "at": 1}, {"x": 50, "t": "How?", "at": 1}, {"x": 94, "t": "So what?", "at": 1}], "pins": [{"x": 6, "t": "Lee and Park found that students were faster.", "s": "only what they found", "at": 2, "cls": "bad", "up": true}, {"x": 94, "t": "…but only 20 students and easy bugs, so it may not hold for complex code.", "s": "how strong it is + what it means", "at": 3, "cls": "good"}]},
        frames: [{"t": "What · how · so what", "s": "Three questions for every source."}, {"t": "Only a summary", "s": "Reports the finding, never judges it."}, {"t": "Analyse it", "s": "Check sample and method, compare sources."}] },
      { term: "Proper APA Referencing Styles (in-text and bibliography)", text: `APA 7 is an <b>author–date</b> style: a short citation in the text, and the full entry in the reference list (APA, n.d.-a).<br><br><b>In the text:</b> in brackets (Lee & Park, 2024), in a sentence Lee and Park (2024). Three or more authors: <i>et al.</i> from the first citation (Smith et al., 2023). A quote gets the page: (Lee & Park, 2024, p. 12). No date: (n.d.).<br><br><b>In the reference list:</b> alphabetical by first author, hanging indent. Every in-text citation is in the list, and every entry in the list is cited in the text.<br>Journal article: Author, A. A., & Author, B. B. (Year). Title in sentence case. <i>Journal Name, volume</i>(issue), pages. https://doi.org/…<br><br>Zotero or Word's citation tool helps, but always check the result.`, weak: "(lee, park, 2024, page 4) / www.journal.com", better: "In-text: (Lee & Park, 2024) · List: Lee, J., & Park, S. (2024). Title in sentence case. <i>Journal Name, 8</i>(2), 10–25. https://doi.org/…", keys: "APA 7, author–date, & vs and, et al., DOI",
        vis: {"type": "redline", "label": "APA 7", "tokens": ["In-text: ", {"fix": ["(lee, park, 2024, page 4)", "(Lee & Park, 2024)"], "note": "names, &"}, "<br>List: ", {"fix": ["www.journal.com", "Lee, J., & Park, S. (2024). Title in sentence case. <i>Journal Name, 8</i>(2), 10–25. https://doi.org/…"], "note": "bare URL"}]},
        frames: [{"t": "Author–date", "s": "In the text: (Author & Author, Year)."}, {"t": "Sloppy references", "s": "Lowercase names, \"page\", a bare URL."}, {"t": "Full reference + DOI", "s": "Authors, year, title, journal, volume, pages, DOI."}] },
    ],
    activity: {
      name: "The Plagiarism Investigation", minutes: 5,
      intro: "You are the exam committee. Read the evidence and answer the four questions.",
      kind: "investigation",
      evidence: [
        { label: "Original article (fictional)", html: `<p><i>Lee, J., & Park, S. (2024). AI assistants and novice debugging. Journal of Computing Education, 8(2), 10–25.</i></p><p>"In our experiment with 20 second-year students, participants who used an AI coding assistant located and fixed syntax errors 12% faster than the control group. However, when asked to explain their fixes afterwards, they gave correct explanations less often, which suggests that speed gains may come at the cost of understanding."</p>` },
        { label: "Student version", html: `<p>In an experiment with 20 second-year students, people who used an AI coding assistant found and fixed syntax errors 12% quicker than the control group. But when they were asked to explain their fixes afterwards, they gave correct explanations less often, which suggests that speed gains may come at the cost of understanding.</p>` },
        { label: "Student reference", html: `<p>(lee and park, 2024, page 12)</p><p>Reference list: Lee and Park, AI assistants and novice debugging, www.journalofcomputingeducation.com, 2024</p>` },
        { label: "Correct APA 7", html: `<p>In-text: (Lee & Park, 2024) or Lee and Park (2024)</p><p>Reference list: Lee, J., & Park, S. (2024). AI assistants and novice debugging. <i>Journal of Computing Education, 8</i>(2), 10–25.</p>` },
      ],
      questions: ["Is the student version properly paraphrased? Why (not)?", "Which statement(s) need a citation?", "Write one sentence that <b>summarises</b> the study, and one that <b>critically analyses</b> it. What is the difference?", "How would you correct the student's reference?"],
      answer: `<b>1.</b> No – it is patchwriting: same structure, only a few words swapped ("found" for "located", "quicker" for "faster"), and no citation at all. That is plagiarism.<br>
        <b>2.</b> The 12% faster result and the claim about weaker explanations both come from Lee and Park and need (Lee & Park, 2024).<br>
        <b>3.</b> <i>Summary:</i> Lee and Park (2024) found that students using an AI assistant fixed syntax errors faster but explained their fixes less accurately. <i>Critical analysis:</i> Because the study used only 20 students and simple syntax errors, it is unclear whether the speed gain holds for logical bugs or larger codebases. The summary repeats what they found; the analysis judges how strong it is.<br>
        <b>4.</b> Capitalise the names, use "&" inside brackets, write "p." instead of "page" (optional for a paraphrase), and give the full reference: Lee, J., & Park, S. (2024). AI assistants and novice debugging. <i>Journal of Computing Education, 8</i>(2), 10–25.`,
    },
  },

  /* ============================ MEMBER 6 ============================ */
  {
    id: "m6", type: "member", member: 6, nav: "6 · Convincing thesis", start: 53, minutes: 9, part: 2,
    title: "Making Your Thesis Convincing",
    sub: "Turning research into an argument a jury trusts",
    core: "My thesis has good ideas, but how do I make a reader (and a committee) trust it and follow it from the first page to the last?",
    intro: `Mohammed showed how to plan a thesis, and Mika showed how to back it up with sources. My part is the last step: turning that research into an argument a reader can follow and believe.<br><br>
      A reader can't look inside your head. They only see what is on the page, and a jury only hears your answers. If a step in your argument is missing, the paragraphs don't connect, a chart is misleading or the conclusion claims more than the data shows, <b>they stop trusting the whole thesis</b>, even when the research itself was good.`,
    future: "Your internship report, justifying a technical decision to your team, charts in a project status report, and the graduation jury.",
    concepts: [
      { term: "Argument Development",
        text: `An academic argument is a claim supported by reasons and evidence; readers won't accept a claim just because you state it (Occidental College Writing Center, 2018). In a thesis the claim is your thesis statement, and every chapter must add something that supports it.<br><br>
          <b>Toulmin's model</b> (Purdue University Online Writing Lab, n.d.-d): essential – <b>claim</b>, <b>grounds</b> (evidence), <b>warrant</b> (the assumption linking grounds to claim). Optional – <b>qualifier</b>, <b>rebuttal</b>, <b>backing</b>. The warrant is often unstated, and an argument is only as strong as its weakest warrant (Blinn College Bryan Writing Center, n.d.).<br><br>
          <table class="tbl"><tr><th>Part</th><th>Example (fictional numbers)</th></tr>
          <tr><td>Claim</td><td>AI coding assistants help bachelor IT students fix bugs faster.</td></tr>
          <tr><td>Grounds</td><td>With an assistant: 45 min on average; without: 48 min.</td></tr>
          <tr><td>Warrant</td><td>Time to fix a standard bug in a lab is a fair measure of debugging performance.</td></tr>
          <tr><td>Qualifier</td><td>"In this sample, slightly faster" instead of "much faster".</td></tr>
          <tr><td>Rebuttal</td><td>The difference was small, not significant, and only one bug was tested.</td></tr></table>
          Present the opposing view fairly and answer it (Austin Peay State University Writing Center, n.d.). If you can't answer a strong counterargument, adjust your claim (Texas A&M University Writing Center, n.d.-a). A qualified claim is not weak: it is a claim your evidence can carry.`,
        weak: "AI makes students much better programmers.", better: "In this sample, students with an AI assistant were slightly faster, but the difference was not significant.", keys: "claim, grounds, warrant, qualifier, rebuttal, counterargument",
        vis: {"type": "flow", "steps": [{"t": "Claim", "s": "AI assistants help students fix bugs faster", "at": 1}, {"t": "Grounds", "s": "45 vs 48 min on average", "at": 1}, {"t": "Warrant", "s": "lab fix time = debugging performance", "at": 1}, {"t": "Qualifier", "s": "\"in this sample, slightly faster\"", "at": 3, "cls": "good"}, {"t": "Rebuttal", "s": "small, not significant, one bug", "at": 3, "cls": "good"}], "stickers": [{"t": "\"much better programmers!\" ✗ overclaim", "at": 2, "cls": "bad", "x": 2, "y": 4}]},
        frames: [{"t": "Claim + grounds + warrant", "s": "Toulmin: readers need reasons, not just a claim."}, {"t": "Claim bigger than the data", "s": "\"much better programmers\""}, {"t": "Qualify and rebut", "s": "A claim your evidence can carry."}] },
      { term: "Logical Flow & Coherence",
        text: `<b>Cohesion</b> means ideas stick together logically; <b>coherence</b> means the text makes sense as a whole (Ontario Institute for Studies in Education, n.d.). Coherence works at every level: sentence, paragraph, section (Rice et al., n.d.).<br><br>
          <b>Four tools:</b><br>
          1. Repeat your key nouns, so the reader never wonders what "it" or "this" is.<br>
          2. Put known information at the start of a sentence and new information at the end.<br>
          3. Give each paragraph one main idea in a clear topic sentence.<br>
          4. <b>Reverse outline</b>: after drafting, write one line per paragraph about what it says and does. It shows paragraphs that are off topic, repeated or in the wrong order (University of Oklahoma Writing Center, n.d.).`,
        weak: "It showed this was better, which is why it matters.", better: "The debugging test showed a small time difference. This difference matters because…", keys: "one idea per paragraph, topic sentence, old → new, reverse outline",
        vis: {"type": "redline", "label": "Discussion chapter", "tokens": [{"fix": ["It", "The debugging test"], "note": "it = ?"}, " showed ", {"fix": ["this was better", "a small time difference"], "note": "this = ?"}, {"fix": [", which is why it matters.", ". This difference matters because…"], "note": "which?"}]},
        frames: [{"t": "Ideas that stick together", "s": "Cohesion in sentences, coherence in the whole text."}, {"t": "Unclear \"it\" and \"this\"", "s": "The reader loses track."}, {"t": "Repeat key nouns", "s": "Known → new, then check with a reverse outline."}] },
      { term: "Transition Sentences",
        text: `Transitions connect sentences, paragraphs and sections and tell the reader what to do with the information (University of North Carolina Writing Center, n.d.-e). Inside a paragraph one word is usually enough; between paragraphs, summarise what you just finished and show what comes next.<br><br>
          <table class="tbl"><tr><th>Relationship</th><th>Examples</th></tr>
          <tr><td>Add</td><td>in addition, moreover</td></tr><tr><td>Contrast</td><td>however, in contrast</td></tr>
          <tr><td>Cause and result</td><td>therefore, as a result</td></tr><tr><td>Sequence</td><td>first, then, finally</td></tr>
          <tr><td>Example</td><td>for instance</td></tr></table>
          <b>Watch out:</b> "therefore" with no real cause, or "however" with no contrast, makes your <i>logic</i> wrong, not just your style.`,
        weak: "Students used an AI assistant. Debugging time was recorded. The groups differed a little.", better: "To test this, debugging time was recorded for students with and without an AI assistant. As a result, we could compare both groups directly. However, the difference was small.", keys: "signposts, add / contrast / cause / sequence, choose the right word",
        vis: {"type": "chain", "parts": [{"link": "To test this,"}, {"s": "Debugging time was recorded for students with and without an AI assistant.", "s3": "debugging time was recorded for students with and without an AI assistant."}, {"link": "As a result,"}, {"s": "We could compare both groups directly.", "s3": "we could compare both groups directly."}, {"link": "However,"}, {"s": "The difference was small.", "s3": "the difference was small."}]},
        frames: [{"t": "Signposts for the reader", "s": "Show how the next idea relates to the last."}, {"t": "Choppy sentences", "s": "Facts with no links: what is the relation?"}, {"t": "Pick the right relation", "s": "Add, contrast, cause, sequence. A wrong \"however\" breaks your logic."}] },
      { term: "Data Presentation (Tables and Graphs)",
        text: `In APA, a <b>table</b> has rows and columns; every other visual is a <b>figure</b> (Purdue University Online Writing Lab, n.d.-a). Use a table when the reader needs exact values, a figure when they need to see a pattern.<br><br>
          <b>APA 7 format:</b> number in bold above (Table 1, Figure 1), title in italic title case below · refer to every table/figure in the text by number and say what to notice (never "the chart below") · readable on its own: labelled axes with units, legend, note, good contrast · adapted figures need attribution.<br><br>
          <b>Be honest with the scale.</b> A bar chart that does not start at zero exaggerates differences. Across five studies, 83.5% of participants judged the difference in a truncated bar chart to be larger (Yang et al., 2021), even when the chart showed the axis was truncated (Correll et al., 2020). <b>For bar charts in your thesis: start at zero.</b>`,
        weak: "Bar chart, y-axis 40–50, no title, \"see the chart below\"", better: "<b>Figure 1</b> <i>Mean Debugging Time With and Without an AI Coding Assistant</i>, axis from 0, labelled \"Mean debugging time (minutes)\"", keys: "table vs figure, number + title, refer in text, axis from zero",
        vis: {"type": "bars", "title": "Mean debugging time (minutes)", "max": 50, "min2": 44, "min3": 0, "unit": "", "bars": [{"l": "Without AI", "v": 48, "at": 2}, {"l": "With AI", "v": 45, "at": 2}], "stickers": [{"t": "83.5% saw a bigger difference in truncated charts", "at": 1, "x": 80, "y": 24}, {"t": "axis starts at 44 ✗", "at": 2, "cls": "bad", "x": 2, "y": 70, "v": "2"}, {"t": "Figure 1 · axis from 0 ✓", "at": 3, "cls": "good", "x": 2, "y": 70}]},
        frames: [{"t": "Be honest with the scale", "s": "83.5% judged a truncated difference larger (Yang et al., 2021)."}, {"t": "Truncated axis", "s": "3 minutes looks like a huge gap."}, {"t": "Axis from 0, numbered, titled", "s": "Now the small difference looks small."}] },
      { term: "Conclusion & Implications",
        text: `A strong thesis conclusion does four things (University of Melbourne, n.d.):<br>
          1. <b>Answers the research question</b> briefly and recaps key findings.<br>
          2. <b>States the implications</b>: "so what, and why should the reader care?" (University College Dublin Writing Centre, n.d.).<br>
          3. <b>Admits the limitations</b> (sample, scope, method) as a boundary, not an apology.<br>
          4. <b>Suggests specific future research</b> ("test with more bugs of different difficulty", not "more research is needed").<br><br>
          Do <b>not</b> introduce new evidence in the conclusion (San José State University Writing Center, 2021), and don't just repeat your thesis statement (University of North Carolina Writing Center, n.d.-a). <b>The claim must match the evidence.</b>`,
        weak: "AI makes students better programmers. More research is needed.", better: "Students were slightly faster in this sample (not significant). Limited to one bug; future work should test several bugs of different difficulty.", keys: "answer, so what, limitations, future research, no new evidence, claim = evidence",
        vis: {"type": "check", "title": "A conclusion does four things", "items": ["Answers the question", "So what?", "Limitations", "Specific future research"], "fail": [0, 1, 2, 3], "weak": "AI makes students better programmers. More research is needed.", "better": "Students were slightly faster in this sample (not significant). Limited to one bug; future work should test several bugs of different difficulty."},
        frames: [{"t": "Four jobs", "s": "Answer, implications, limitations, future work."}, {"t": "Overclaim + cliché", "s": "Fails all four."}, {"t": "Claim = evidence", "s": "Specific limits, specific next studies, no new evidence."}] },
    ],
    activity: {
      name: "You're Facing the Graduation Jury", minutes: 5,
      intro: "Use this fictional study: <b>40 students, one bug: 48 min without an AI assistant, 45 min with one, not significant (p = .41).</b> Prepare a <b>60-second explanation</b>, then a classmate acts as jury and asks one hard question.",
      kind: "jury",
      tasks: ["What did you investigate?", "What do your findings show?", "What conclusion did you reach?", "What are the implications (and limitations)?"],
      jury: ["Why did you test only one bug?", "How do you know the difference is not chance?", "What result would have changed your conclusion?", "Who should not rely on your result?", "What would you do differently if you started again?"],
      graduation: ["Evidence of competencies gained through internships and other projects", "A clear and convincing explanation", "A well-organised and readable portfolio", "The ability to answer jury questions accurately", "A professional presentation within 15–20 minutes"],
      tip: "Answer within the evidence. If the data cannot answer the question, say so and name it as a limitation. Listen to the whole question before you answer.",
      answer: `<p><b>Model 60-second pitch (fictional study):</b></p><p>"We investigated whether an AI coding assistant helps bachelor IT students fix bugs faster. Forty students fixed the same bug, half with an assistant and half without. The assistant group was about three minutes faster, 45 versus 48 minutes, but the difference was not significant. So we found no clear evidence that the assistant speeds up debugging. Our study is limited to one bug and one lab session, so future research should test several bugs."</p>`,
    },
    backup: {
      name: "Backup: Repair the thesis", minutes: 5,
      intro: "Find the four mistakes in this extract (fictional data) and say how to fix them. 3 min find, 2 min reveal & score.",
      extract: `<p class="muted">Extract from "Does an AI Coding Assistant Speed Up Debugging?" (fictional)</p>
        <p><b>Introduction.</b> AI coding assistants are now used by most IT students (Smith, Jones, Patel, & Lee, 2023). Brown (2021) argues that they reduce frustration during debugging.</p>
        <p><b>Results.</b> Forty students fixed the same bug. Mean debugging time was 48 minutes without an assistant and 45 minutes with one (see the chart below). The difference was not statistically significant (p = .41).</p>
        <div id="bad-chart"></div>
        <p>Participants were second-year students recruited by email. Each one completed the task alone in a lab.</p>
        <p><b>Conclusion.</b> AI coding assistants make students much better programmers. Therefore, universities should make them mandatory. A survey of 500 professional developers also confirms this.</p>
        <p><b>References</b><br>Smith, J., Jones, K., Patel, R., & Lee, S. (2023). Student use of AI coding tools. <i>Journal of Computing Education, 12</i>(2), 44–58.</p>`,
      checklist: ["Citation problem found (APA in-text and reference list)", "Paragraph in the wrong place found", "Misleading or badly labelled chart found", "Unsupported conclusion found"],
      answer: `<table class="tbl"><tr><th>Problem</th><th>What is wrong</th><th>Fix</th></tr>
        <tr><td>Citation</td><td>Four authors → APA uses "et al." from the first citation. Brown (2021) is cited but missing from the reference list.</td><td>(Smith et al., 2023). Add Brown (2021) or remove it.</td></tr>
        <tr><td>Misplaced paragraph</td><td>The participants paragraph is method information but appears after the results, with no link.</td><td>Move it to the Method section, before the Results.</td></tr>
        <tr><td>Chart</td><td>Y-axis starts at 40, so a 3-minute difference (~6%) looks like a third. No number or title; text says "the chart below".</td><td>Axis from 0, label "Mean debugging time (minutes)", <b>Figure 1</b> <i>Mean Debugging Time With and Without an AI Coding Assistant</i>. "As Figure 1 shows, the difference was small."</td></tr>
        <tr><td>Conclusion</td><td>"Much better programmers" and "mandatory" are not supported; "therefore" fakes logic; the survey is new, uncited evidence; no limitations or future research.</td><td>See repaired version.</td></tr></table>
        <p><b>Repaired conclusion:</b> In this study of 40 students, those who used an AI coding assistant fixed the bug about three minutes faster on average (45 vs. 48 minutes), but the difference was not statistically significant. This study therefore found no clear evidence that the assistant improves debugging speed. The result is limited to one bug, one lab session, and second-year students. Future research should use several bugs of different difficulty and also measure whether students understand the fix they apply.</p>`,
    },
  },

  /* =================== GAME 2 · THESIS DETECTIVE =================== */
  /* kind "detective": a page of a fictional thesis with hidden mistakes. Every <span class="flaw"> in
     `page` is one mistake; `fixes` (same order) is revealed one by one. */
  {
    id: "game2", type: "game", nav: "Game · Thesis Detective", start: 62, minutes: 10, part: 2,
    host: [4, 5, 6],
    title: "Thesis Detective",
    lead: "Three pages from a (fictional) thesis: <i>Does an AI coding assistant speed up debugging?</i> Every page hides <b>three mistakes</b>. Find them.",
    blocks: [
      { h: "How to play", html: `<ol class="steps">
        <li>Three rounds, one page per round, three hidden mistakes per page.</li>
        <li>Read the page with your team. <b>First team to raise a hand</b> names one mistake <b>and</b> how to fix it.</li>
        <li>Right: we reveal it and you get the point. Wrong: the next team may try.</li>
      </ol>` },
      { h: "Points", html: `<ul class="steps">
        <li>+1 per mistake found and fixed.</li>
        <li>Only the mistake without the fix? The other teams can steal the point.</li>
      </ul>` },
    ],
    rounds: [
      { host: 4, kind: "detective", minutes: 3,
        name: "Round 1 · The introduction",
        task: "Find the three mistakes in research question, thesis statement and tone.",
        page: `<p><b>1. Introduction</b></p>
          <p>AI is changing everything in IT, and <span class="flaw">it is really amazing how much it helps you when you code</span>. Many bachelor students now use assistants such as GitHub Copilot while they debug.</p>
          <p><span class="flaw">Research question: Is AI good for programming?</span></p>
          <p>To answer this, debugging time was measured for students with and without an AI assistant. <span class="flaw">Thesis statement: AI coding assistants are used by IT students.</span></p>`,
        fixes: [
          { what: "Informal, emotional tone", fix: "No \"really\", \"amazing\" or \"you\". Write: <i>AI coding assistants are increasingly used in programming education.</i>" },
          { what: "Research question too vague", fix: "Not feasible or measurable (FINER). Write: <i>What is the effect of an AI coding assistant on the debugging time of bachelor IT students?</i>" },
          { what: "Thesis statement is a fact, not arguable", fix: "Take a position someone could disagree with: <i>An AI coding assistant reduces debugging time for simple bugs, but not for complex ones.</i>" },
        ] },
      { host: 5, kind: "detective", minutes: 3,
        name: "Round 2 · The literature review",
        task: "Compare with the original source. Find the three mistakes in citing and paraphrasing.",
        source: `<b>Original (Lee & Park, 2024, p. 12):</b> "Students who relied on AI suggestions fixed syntax errors faster but struggled to explain their own fixes."`,
        page: `<p><b>2. Literature review</b></p>
          <p><span class="flaw">Students who depended on AI suggestions repaired syntax errors quicker but had trouble explaining their own fixes.</span> <span class="flaw">Most IT students now use an AI assistant every day.</span></p>
          <p>A survey of first-year students points in the same direction <span class="flaw">(Smith, Jones, Patel, & Lee, 2023)</span>.</p>`,
        fixes: [
          { what: "Patchwriting, and no citation", fix: "Only a few words were swapped. Rewrite in your own words and structure, and cite: <i>Relying on AI suggestions helped students fix errors quickly, but they could often not explain why the fix worked (Lee & Park, 2024).</i>" },
          { what: "Claim without a source", fix: "Who says \"most\" and \"every day\"? Add a source, or remove the claim." },
          { what: "Wrong APA in-text citation", fix: "Four authors: use the first author + et al. from the first citation: <i>(Smith et al., 2023)</i>." },
        ] },
      { host: 6, kind: "detective", minutes: 3,
        name: "Round 3 · Results and conclusion",
        task: "Find the three mistakes in the chart and the conclusion.",
        page: `<p><b>4. Results</b></p>
          <p>Forty students fixed the same bug. Mean debugging time was 48 minutes without and 45 minutes with an assistant (p = .41). <span class="flaw">As the chart below shows, the AI group was much faster.</span></p>
          <p><b>5. Conclusion</b></p>
          <p><span class="flaw">Therefore, AI coding assistants make students better programmers.</span> <span class="flaw">A survey of 500 professional developers also confirms this.</span></p>`,
        chart: { data: [{ label: "No AI", value: 48 }, { label: "AI", value: 45 }], min: 40, max: 50 },
        fixes: [
          { what: "Misleading chart", fix: "The y-axis starts at 40, so 3 minutes looks huge, and the chart has no number or title. Start at 0, add <i>Figure 1. Mean Debugging Time With and Without an AI Coding Assistant</i>, and write \"As Figure 1 shows, the difference was small.\"" },
          { what: "Claim stronger than the data", fix: "One bug, 40 students, not significant. Write: <i>This study found no clear evidence that the assistant speeds up debugging.</i>" },
          { what: "New evidence in the conclusion", fix: "The survey is new, uncited and not in the results. Remove it, and name a limitation and future research instead." },
        ] },
    ],
  },

  /* ============================ CONCLUSION ============================ */
  {
    id: "end", type: "info", nav: "Conclusion", start: 72, minutes: 3, part: 0,
    host: [1, 2, 3, 4, 5, 6],
    title: "What you take with you",
    lead: "Whether it's an email to an angry client or a thesis in front of a jury: <b>say the main thing early, support it, own it, and propose the next step.</b>",
    blocks: [
      { h: "Today's winner", html: `<div id="podium"></div>` },
      { h: "Next", html: `<p>Press <b>Next</b> for the <b>Summary notes</b> (the 📄 at the end of the timeline) and print or save them as PDF. Every term from today is on one page.</p>` },
    ],
  },
  ],

  /* ===================== SUMMARY NOTES (handout) ===================== */
  summary: [
    { part: "Part 1 · Workplace", rows: [
      ["Subject Line Clarity (M1)", "Topic + what is expected, e.g. 'Feedback Required by Friday'.", "Does the subject say what I need?"],
      ["Appropriate Salutations (M1)", "Match the audience and formality.", "Did I use the right name and greeting?"],
      ["Professional Tone (M1)", "Readers guess tone right only ~56% of the time: use courtesy phrases.", "Could this sound rude without my voice?"],
      ["Purpose Statement (M1)", "BLUF: purpose → context → next step.", "Is the purpose in line 1?"],
      ["Formal Language (M1)", "Simple beats complicated; no slang.", "Any 'due to the fact that' or 'lol'?"],
      ["Conciseness (M2)", "Short, with words your reader knows.", "Can I delete this without losing meaning?"],
      ["Paragraph Structure (M2)", "One idea per paragraph, main point first (BLUF).", "Is my main point in the first two sentences?"],
      ["Active vs. Passive (M2)", "Active by default, passive on purpose.", "Is it clear who does what?"],
      ["Proper Formatting (M2)", "White space, bullets, little bold.", "Can someone understand it in 10 seconds?"],
      ["Grammar & Spelling (M2)", "Mistakes cost credibility.", "Did I check names, dates and numbers?"],
      ["Politeness & Courtesy (M3)", "Soften the hit to 'face' – polite, not fake.", "Polite without over-apologising?"],
      ["Clear Call to Action (M3)", "What, who, by when. One ask per email.", "Is the ask in the first and last paragraph?"],
      ["Email Signature (M3)", "Name, role, company, contact. Clean.", "Can a stranger reach me from it?"],
      ["Responding Promptly (M3)", "Acknowledge fast, answer fully later, right channel.", "Did I give a time frame?"],
      ["Tact – TECH (M3)", "Timely, Empathetic, Clear, Honest + bring a plan.", "Bad news early, owned, with a next step?"],
    ]},
    { part: "Part 2 · Thesis", rows: [
      ["Research Question / Hypothesis (M4)", "FINER. H0 and H1. Testable.", "Can my question be answered with my resources?"],
      ["Thesis Statement (M4)", "Clear, specific, arguable, focused.", "Could someone disagree with it?"],
      ["Literature Review (M4)", "Themes + synthesis, not a list.", "Am I connecting sources, or just listing them?"],
      ["Formal Academic Tone (M4)", "No 'you', no value judgements, precise.", "Any 'really', 'amazing', 'basically'?"],
      ["Structure (M4)", "Intro → body → conclusion; paragraph = claim + evidence + link.", "Does every paragraph link back to my argument?"],
      ["Evidence & Citations (M5)", "CRAAP test; introduce, give and explain the evidence.", "Is every borrowed claim cited, and is the source credible?"],
      ["Paraphrasing vs. Quoting (M5)", "New words AND new structure, still cite. Quote only exact words that matter.", "Is it patchwriting?"],
      ["Avoiding Plagiarism (M5)", "Source next to every note; cite while writing; AI use declared.", "Do I know where each idea came from?"],
      ["Critical Analysis vs. Summary (M5)", "What did they find, how, and so what?", "Did I evaluate and compare, not just repeat?"],
      ["APA Referencing (M5)", "Author–date in text, full entry in list.", "& vs and, et al., DOI, italics correct?"],
      ["Argument Development (M6)", "Claim + grounds + warrant; qualifier + rebuttal.", "Can I say why each piece of evidence proves the claim?"],
      ["Logical Flow & Coherence (M6)", "One idea per paragraph; known → new.", "Reverse outline: does each paragraph support the main idea?"],
      ["Transition Sentences (M6)", "A transition is a logical claim.", "Every 'however' a contrast, every 'therefore' a cause?"],
      ["Data Presentation (M6)", "Table = exact values, figure = pattern. Number, title, refer.", "Bar chart from zero? Axes labelled with units?"],
      ["Conclusion & Implications (M6)", "Answer, so what, limitations, future research.", "No new evidence? Claim not stronger than data?"],
    ]},
  ],

  /* ===================== TEAM REFLECTIONS (shown before the references) ===================== */
  reflections: [
    { member: 1, learned: "I have always been a bit confused about how to write the proper salutation, even though we learned it a few times, but this made it clear. I got a better understanding of professional language, and of why communicating in simple language is more important than trying to sound intelligent.",
      well: "We started early and had a clear division of who wants to talk about what. There were no real problems.",
      better: "We could have spent a bit more time on the material itself rather than on making it look pretty. A little more communication (from my side too) could have made things a lot smoother." },
    { member: 2, learned: "That I write way too much. I always want to explain every technical detail, but most people just want to know what's going on and what they need to do. Also, explaining jargon doesn't really help. It's better to just not use it when the other person isn't technical.",
      well: "Finding sources was easier than I expected. There's actual research on this, like a study where a shorter email got almost twice as many replies, which I thought was pretty cool. Making the bad email for the activity was also fun and helped me understand my own part better.",
      better: "Actually doing it myself. It's easy to explain, but I still write long messages. I also want to check my sources better next time, because some of them I only read in summaries at first." },
    { member: 3, learned: "Not to write too much to the point. I should write with sympathy, because empathy does not work for me.",
      well: "Documentation and gathering resources. There are a ton of resources available out there. This part felt like a breeze.",
      better: "Practise more. I was unable to practise this part because of all the other projects. Make my own logo and add it to the emails I send out, even during my internship." },
    { member: 4, learned: "I learned how to build a good plan for my writing, and which elements it should have so I do not forget any of them.",
      well: "We started quite early and decided quite clearly what we needed to do. We also had a clear division within the team, without any conflict between us.",
      better: "There could probably have been a bit more reflection, and for the app, we could have planned better with the team." },
    { member: 5, learned: "Bad paraphrasing (patchwriting) still counts as plagiarism. Important for my thesis.",
      well: "Turning the research into the app and a story with scenes. Finding good, reliable sources.",
      better: "Start earlier and plan the timings from the start. Communicate more with the team. Spread the work better, because a lot of it ended up on a few people." },
    { member: 6, learned: "I learned how to finish a bachelor's thesis, from checking your work to presenting it. I also learned how to find good sources and use them correctly.",
      well: "I knew what I had to do for my part. The division in the group was clear, so we had no problems with each other.",
      better: "We started quite late, so we had less time to prepare. If we had started earlier, we could have checked each other's parts and practised the presentation more." },
  ],

  references: [
    "American Psychological Association. (n.d.-a). <i>Basic principles of citation</i>. APA Style. https://apastyle.apa.org/style-grammar-guidelines/citations/basic-principles",
    "American Psychological Association. (n.d.-b). <i>Paraphrasing</i>. APA Style. https://apastyle.apa.org/style-grammar-guidelines/citations/paraphrasing",
    "American Psychological Association. (n.d.-c). <i>Quotations</i>. APA Style. https://apastyle.apa.org/style-grammar-guidelines/citations/quotations",
    "Antioch University Writing Center. (n.d.). <i>Academic tone for formal writing</i>. https://www.antioch.edu/wp-content/uploads/2018/06/Academic-Tone-for-Formal-Writing.pdf",
    "Austin Peay State University Writing Center. (n.d.). <i>Argumentative essay handout</i>. https://www.apsu.edu/writingcenter/writing-resources/argumentative-essay-handout.pdf",
    "Blinn College Bryan Writing Center. (n.d.). <i>Toulmin argument</i>. https://www.blinn.edu/writing-centers/wide/toulmin-argument.html",
    "Boise State University Writing Center. (2023). <i>Quick guide to professional emails</i>. Boise State University. https://www.boisestate.edu/writingcenter/wp-content/uploads/sites/478/2023/11/Writing-Center-Professional-Email-Guide-FA23.pdf",
    "Brown, P., & Levinson, S. C. (1987). <i>Politeness: Some universals in language usage</i>. Cambridge University Press. https://doi.org/10.1017/CBO9780511813085",
    "Correll, M., Bertini, E., & Franconeri, S. (2020). <i>Truncating the y-axis: Threat or menace?</i> [Paper presentation]. CHI 2020, Honolulu, HI, United States. https://arxiv.org/abs/1907.02035",
    "Epic Essay. (n.d.). <i>Academic essay format explained: Structure, standards and common mistakes</i>. https://www.epic-essay.com/blogs/academic-essay-format-explained-structure-standards-and-common-mistakes",
    "Exclaimer. (2026). <i>When it matters: How people really communicate</i>. https://exclaimer.com/blog/how-people-really-communicate/",
    "Giurge, L. M., & Bohns, V. K. (2021). You don't need to answer right away! Receivers overestimate how quickly senders expect responses to non-urgent work emails. <i>Organizational Behavior and Human Decision Processes, 167</i>, 114–128. https://doi.org/10.1016/j.obhdp.2021.08.002",
    "Grammarly. (2024, January 29). <i>How to write professional Slack messages, with 8 Slack etiquette tips</i>. https://www.grammarly.com/blog/writing-tips/professional-slack-messages/",
    "Howard, R. M. (1995). Plagiarisms, authorships, and the academic death penalty. <i>College English, 57</i>(7), 788–806. https://doi.org/10.2307/378403",
    "<i>How to ask the right research questions</i>. (n.d.). New Writers Welcome. Medium. https://medium.com/new-writers-welcome/how-to-ask-the-right-research-questions-d9215eee7c0e",
    "Kruger, J., Epley, N., Parker, J., & Ng, Z.-W. (2005). Egocentrism over e-mail: Can we communicate as well as we think? <i>Journal of Personality and Social Psychology, 89</i>(6), 925–936. https://doi.org/10.1037/0022-3514.89.6.925",
    "McAdoo, T. (2023, April 7). <i>How to cite ChatGPT</i>. APA Style Blog. https://apastyle.apa.org/blog/how-to-cite-chatgpt",
    "McGill University. (n.d.). <i>The oral defence</i>. https://www.mcgill.ca/gradsupervision/timelines/exams/oral-defence",
    "Meriam Library, California State University, Chico. (2010). <i>Evaluating information: Applying the CRAAP test</i>. https://library.csuchico.edu/sites/default/files/craap-test.pdf",
    "Nielsen, J. (1997, September 30). <i>How users read on the web</i>. Nielsen Norman Group. https://www.nngroup.com/articles/how-users-read-on-the-web/",
    "Occidental College Writing Center. (2018). <i>The research process: How to start writing</i>. https://www.oxy.edu/sites/default/files/assets/Writing_Center/Writing_Resource_Docs/research_paper_-_step_2_writing_process.pdf",
    "Oklahoma State University Spears School of Business. (n.d.). <i>Email communication guide</i>. https://business.okstate.edu/site-files/archive/docs/eastin/email_communication_guide19.pdf",
    "Onuoha, L. (2026, February 9). <i>Effective strategies for communicating bad news</i>. University of Maryland, Project Management Center for Excellence. https://pm.umd.edu/2026/02/09/effective-strategies-for-communicating-bad-news/",
    "Ontario Institute for Studies in Education. (n.d.). <i>How to write cohesively</i>. University of Toronto. https://www.oise.utoronto.ca/skillshub/node/51",
    "Oppenheimer, D. M. (2006). Consequences of erudite vernacular utilized irrespective of necessity: Problems with using long words needlessly. <i>Applied Cognitive Psychology, 20</i>(2), 139–156. https://doi.org/10.1002/acp.1178",
    "Penn State College of Earth and Mineral Sciences. (n.d.). <i>E-mail etiquette</i>. Style for Students Online. https://courses.ems.psu.edu/styleforstudents/node/1979",
    "Purdue University Online Writing Lab. (n.d.-a). <i>APA tables and figures</i>. https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/apa_tables_and_figures.html",
    "Purdue University Online Writing Lab. (n.d.-b). <i>Choosing passive voice</i>. https://owl.purdue.edu/owl/general_writing/academic_writing/active_and_passive_voice/choosing_passive_voice.html",
    "Purdue University Online Writing Lab. (n.d.-c). <i>Email etiquette</i>. https://owl.purdue.edu/owl/general_writing/academic_writing/email_etiquette.html",
    "Purdue University Online Writing Lab. (n.d.-d). <i>Toulmin argument</i>. https://owl.purdue.edu/owl/general_writing/academic_writing/historical_perspectives_on_argumentation/toulmin_argument.html",
    "Purdue University Online Writing Lab. (n.d.-e). <i>Transitional devices</i>. https://owl.purdue.edu/owl/general_writing/mechanics/transitions_and_transitional_devices/transitional_devices.html",
    "Rice, M., White, E., & Bircher, J. (n.d.). <i>Coherence and flow: From old to new information</i>. Yale Poorvu Center for Teaching and Learning. https://poorvucenter.yale.edu/sites/default/files/2024-12/Coherence%20and%20Flow%20From%20Old%20to%20New%20Information%20GWL%20Handout.pdf",
    "Robert Half. (n.d.). <i>Email signature etiquette: The good, the bad and the unnecessary</i>. https://www.roberthalf.com/us/en/insights/career-development/email-signature-etiquette-the-good-the-bad-and-the-unnecessary",
    "Rogers, T., & Lasky-Fink, J. (2023, September 11). <i>When writing for busy readers, less is more</i>. Behavioral Scientist. https://behavioralscientist.org/when-writing-for-busy-readers-less-is-more/",
    "San José State University Writing Center. (2021). <i>Conclusion section for research papers</i>. https://sjsu.edu/writingcenter/docs/handouts/Conclusion%20Section%20for%20Research%20Papers.pdf",
    "Scribbr. (n.d.). <i>How to write a strong hypothesis: Steps &amp; examples</i>. https://www.scribbr.com/methodology/hypothesis/",
    "Sehgal, K. (2016, November 22). <i>How to write email with military precision</i>. Harvard Business Review. https://hbr.org/2016/11/how-to-write-email-with-military-precision",
    "Shulman, H. C., Dixon, G. N., Bullock, O. M., & Colón Amill, D. (2020). The effects of jargon on processing fluency, self-perceptions, and scientific engagement. <i>Journal of Language and Social Psychology, 39</i>(5–6), 579–597. https://doi.org/10.1177/0261927X20902177",
    "Texas A&M University Writing Center. (n.d.-a). <i>Arguments</i>. https://writingcenter.tamu.edu/guides/resources/arguments.html",
    "Texas A&M University Writing Center. (n.d.-b). <i>Dissertation defense</i>. https://writingcenter.tamu.edu/guides/resources/dissertation-defense.html",
    "ThesisAI. (n.d.). <i>How to write a thesis statement</i>. https://www.thesisai.io/blog/how-to-write-a-thesis-statement/",
    "Tyler, J. R., & Tang, J. C. (2003). When can I expect an email response? A study of rhythms in email usage. In K. Kuutti, E. H. Karsten, G. Fitzpatrick, P. Dourish, & K. Schmidt (Eds.), <i>ECSCW 2003: Proceedings of the Eighth European Conference on Computer Supported Cooperative Work</i> (pp. 239–258). Kluwer Academic Publishers. https://doi.org/10.1007/978-94-010-0068-0_13",
    "University College Dublin Writing Centre. (n.d.). <i>Conclusions</i>. https://www.ucd.ie/writingcentre/t4media/Conclusions%20SoRh.pdf",
    "University of Melbourne. (n.d.). <i>Writing the conclusion</i>. https://students.unimelb.edu.au/academic-skills/graduate-research-services/writing-thesis-sections-part-1/Writing-the-conclusion",
    "University of North Carolina Writing Center. (n.d.-a). <i>Conclusions</i>. https://writingcenter.unc.edu/tips-and-tools/conclusions/",
    "University of North Carolina Writing Center. (n.d.-b). <i>Evidence</i>. https://writingcenter.unc.edu/tips-and-tools/evidence/",
    "University of North Carolina Writing Center. (n.d.-c). <i>Literature reviews</i>. https://writingcenter.unc.edu/tips-and-tools/literature-reviews/",
    "University of North Carolina Writing Center. (n.d.-d). <i>Paragraphs</i>. https://writingcenter.unc.edu/tips-and-tools/paragraphs/",
    "University of North Carolina Writing Center. (n.d.-e). <i>Transitions</i>. https://writingcenter.unc.edu/tips-and-tools/transitions/",
    "University of Oklahoma Writing Center. (n.d.). <i>Reverse outline</i>. https://www.ou.edu/content/dam/writingcenter/docs/writing-guides/reverse_outline_handout.pdf",
    "University of Wisconsin–Madison Writing Center. (n.d.). <i>Use the active voice</i>. https://writing.wisc.edu/handbook/ccs_activevoice/",
    "Vignovic, J. A., & Thompson, L. F. (2010). Computer-mediated cross-cultural collaboration: Attributing communication errors to the person versus the situation. <i>Journal of Applied Psychology, 95</i>(2), 265–276. https://doi.org/10.1037/a0018628",
    "Yang, B. W., Vargas Restrepo, C., Stanley, M. L., & Marsh, E. J. (2021). Truncating bar graphs persistently misleads viewers. <i>Journal of Applied Research in Memory and Cognition, 10</i>(2), 298–311. https://doi.org/10.1016/j.jarmac.2020.10.002",
    "Zehnder, M. (2015). Delivering bad news. <i>PM Network, 29</i>(1), 22–23. https://www.pmi.org/learning/library/delivering-bad-news-9424",
    "<span class='muted'>Lee and Park (2024), Smith et al. (2023) and Brown (2021) in the examples and activities are fictional.</span>",
  ],
};
