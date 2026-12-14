/**
 * privacy.ts
 *
 * The privacy note a supervisor agrees to before the game offers to
 * remember a child. Approved by the project lead on 2026-11-27; the guest's
 * part changed on 2026-11-28 (a guest is no longer kept at all) and
 * 2026-12-10 (kept through a supervisor's "play on"); the typefaces are
 * served with the game since 2026-12-11; the two narratives keep separate
 * progress and records since 2026-12-11; a grown-up's own recordings,
 * made in the studio, are kept on the device since 2026-12-13; since
 * 2026-12-14 the game uses them once a narration is complete, and keeps
 * which explanations a child has heard.
 */

export const PRIVACY_NOTE = `
<p><strong>What stays where.</strong> Everything this game keeps stays in this browser, on this device: where each child is on the path (and which explanations they have already heard, so that the game says less as they grow sure), the settings, and, only when allowed, the things below. Nothing is sent to us or to anyone else. There are no accounts, no advertising, no analytics and no tracking.</p>
<p><strong>A remembered child.</strong> When a supervisor allows it and the child says yes, the game keeps the child's name as a short recording of their own voice (it is never turned into text), and a small picture (160 × 160 pixels) or a pebble the child chose. A child who says no plays as a guest, and the game keeps nothing of the guest: the garden is forgotten after 15 minutes without a touch (a supervisor's "play on" after a sitting keeps it), when the page is closed, or when a remembered child plays. Only a clock stays, for the device and no one in particular: how long guests played today, so that rests still hold.</p>
<p><strong>Microphone and camera.</strong> In the game they are used only while the child is asked for their name or a picture, and only after the browser has asked for permission (the studio uses the microphone only while a grown-up records). The microphone listens only while the pebble glows; the camera takes one picture after a count of three. Nothing else is heard or seen.</p>
<p><strong>The record and the score.</strong> They are kept only when a supervisor confirms that the child agreed, aloud, and then chooses to keep them. The record shows how far down the garden the child has come: when each garden was played, which lesson, how long, wrong tries, help given, and the child's answers to "how is my pace?". It never holds the child's name or picture. Unticking the consent erases the record at once. Only a supervisor can download it, as a file that names the child by number. The rich and the slim narrative each keep their own progress and record; unticking the consent erases both.</p>
<p><strong>A grown-up's own voice.</strong> A parent, teacher or volunteer can read the game's sentences in the recording studio. Those recordings stay in this browser too, and once every sentence of a narration is recorded the game here can play them, as the default voice if the reader chooses. They are sent nowhere: a reader who makes a narration public downloads it as a file and gives it to the project by their own hand, after agreeing to publish it under the CC BY-SA 4.0 licence. The reader can delete a narration, or all their recordings, at any time.</p>
<p><strong>Forgetting.</strong> Deleting a child in the supervisory controls removes their name, picture, progress and record from this browser; the studio deletes a reader's recordings. Clearing this site's data in the browser removes everything.</p>
<p><strong>What the network sees.</strong> Like any web page, the server the game is loaded from sees that the page was loaded. Everything else, the typefaces too, comes from that same server: the game calls no other service, and the server is told nothing about the children.</p>
<p><strong>The supervisor's part.</strong> A parent, nanny, teacher, carer or researcher who keeps a record is responsible for how it is used. Research with children usually needs the parents' written consent and the approval of an ethics board as well, beyond the child's own yes.</p>
`;
