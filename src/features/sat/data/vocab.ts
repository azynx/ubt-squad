// High-utility academic words of the kind Words in Context asks about. Examples are original
// and a little unserious on purpose: a silly sentence sticks.

export interface Word {
  word: string;
  part: string;
  meaning: string;
  ru: string;
  kk: string;
  example: string;
}

// word | part of speech | meaning | Russian | Kazakh | example
const SOURCE = `
ambiguous|adj|open to more than one meaning|двусмысленный|екіұшты|Her "k." was so ambiguous I reread it forty times.
ameliorate|verb|to make better|улучшать|жақсарту|A samsa will not fix my math score, but it will ameliorate the pain.
arbitrary|adj|based on chance or whim, not reason|произвольный|негізсіз|Picking C every time is an arbitrary strategy, and the test knows it.
austere|adj|plain and without comfort|аскетичный|қарапайым, қатаң|My exam-week room is austere: a desk, a lamp, regret.
bolster|verb|to support or strengthen|подкреплять|күшейту|Find the line that bolsters the claim, not the line you like.
candid|adj|honest and direct|откровенный|ашық, шыншыл|To be candid, I did not read the passage.
coalesce|verb|to come together into one|объединяться|бірігу|Five sleepy students coalesced into one study group.
concede|verb|to admit something is true|признавать|мойындау|I concede that the answer was B. I do not forgive it.
conjecture|noun|a guess without full evidence|догадка|болжам|My theory that C is luckier remains conjecture.
contentious|adj|likely to cause argument|спорный|даулы|"Is math invented or discovered?" got contentious by lunch.
corroborate|verb|to confirm with evidence|подтверждать|растау|The browser history corroborated her story about studying.
cursory|adj|quick and not careful|беглый|үстірт|A cursory look at question 20 cost me thirty points.
debunk|verb|to show that something is false|развенчивать|жоққа шығару|Scientists debunked the myth that all-nighters work.
deference|noun|polite respect|почтение|құрмет|Out of deference to grandma, I ate the fifth baursak.
delineate|verb|to describe or mark precisely|очерчивать|нақты сипаттау|The rubric delineates exactly how I lost those points.
dubious|adj|doubtful|сомнительный|күмәнді|A 1600 in three days? Dubious.
eclectic|adj|drawn from many sources|эклектичный|алуан түрлі|His playlist is eclectic: küi, phonk and lo-fi.
elicit|verb|to draw out a response|вызывать|тудыру|The answer key elicited a small scream.
elusive|adj|hard to find or catch|неуловимый|ұстатпайтын|The elusive last ten points to 800.
empirical|adj|based on observation|эмпирический|тәжірибеге негізделген|I have empirical proof that snacks help: nine snacks.
ephemeral|adj|lasting a very short time|мимолётный|өткінші|My motivation on Monday was ephemeral.
equivocal|adj|deliberately unclear|уклончивый|жалтарма|"We will see," said mom, equivocal as ever.
erratic|adj|unpredictable|беспорядочный|тұрақсыз|My mock scores are erratic: 1300, 1150, 1380.
exacerbate|verb|to make worse|усугублять|ушықтыру|Panic exacerbates every timer.
exemplify|verb|to be a typical example of|служить примером|мысал болу|That trap answer exemplifies half right, all wrong.
extol|verb|to praise highly|восхвалять|мадақтау|She extols flashcards like they pay her.
facilitate|verb|to make easier|облегчать|жеңілдету|A quiet room facilitates thinking. So does airplane mode.
feasible|adj|possible to do|осуществимый|жүзеге асатын|Twenty questions a day is feasible. Two hundred is fan fiction.
fervent|adj|very passionate|пылкий|жалынды|He is a fervent believer in the process of elimination.
futile|adj|having no useful result|тщетный|бекер|Arguing with the answer key is futile.
hinder|verb|to get in the way of|препятствовать|кедергі болу|Notifications hinder reading more than hard words do.
hypothesize|verb|to propose an explanation to test|выдвигать гипотезу|болжам жасау|I hypothesize that sleep is free points.
impartial|adj|not favoring either side|беспристрастный|әділ|The timer is impartial: it hates everyone equally.
implicit|adj|suggested but not stated|подразумеваемый|жанама|The implicit message of "read again" is "you are wrong".
inadvertent|adj|not intended|непреднамеренный|байқаусыз|An inadvertent tap changed my answer to D.
incongruous|adj|out of place|неуместный|үйлеспейтін|A meme in the margins looks incongruous, but it works.
indifferent|adj|not caring|безразличный|немқұрайлы|The cat was indifferent to my diagnostic score.
inevitable|adj|certain to happen|неизбежный|сөзсіз|With daily practice, improvement is close to inevitable.
innovative|adj|new and original|новаторский|жаңашыл|An innovative way to avoid homework is still avoiding homework.
intricate|adj|very detailed and complex|замысловатый|күрделі|The sentence was intricate, but its subject was just "box".
juxtapose|verb|to place side by side for contrast|сопоставлять|қатар қою|Juxtapose both texts before choosing.
lament|verb|to express sadness about|сокрушаться|өкіну|We gathered to lament question 12.
lucid|adj|clear and easy to follow|ясный|түсінікті|Her explanation was so lucid that I got mad I had not seen it.
meticulous|adj|extremely careful|скрупулёзный|мұқият|Meticulous students check what x actually stands for.
mitigate|verb|to make less severe|смягчать|жеңілдету, азайту|Guessing mitigates the damage, since there is no penalty.
mundane|adj|ordinary and dull|обыденный|күнделікті|High scores come from mundane things done daily.
negligible|adj|too small to matter|ничтожный|елеусіз|One bad day is negligible. Thirty is a trend.
novel|adj|new and unusual|новый, необычный|тың|On the SAT, "novel" often means new, not a book.
nuanced|adj|showing fine differences|тонкий, нюансированный|нәзік айырмалы|The right answer is nuanced. The loud one is the trap.
obscure|verb|to hide or make unclear|затемнять|көлегейлеу|Long phrases obscure a short subject.
ostensibly|adv|as it appears, perhaps falsely|якобы|сырттай қарағанда|He was ostensibly studying, with TikTok open.
paradox|noun|something that seems to contradict itself|парадокс|қарама-қайшылық|The paradox: slowing down makes you finish faster.
pragmatic|adj|practical|прагматичный|іске бейім|Be pragmatic and flag it, then move on.
precarious|adj|not secure|шаткий|қауіпті, тұрақсыз|My streak is precarious after 23:50.
precede|verb|to come before|предшествовать|алдында болу|Reading the question should precede rereading the passage.
prevalent|adj|widespread|распространённый|кең таралған|The "half right" trap is prevalent.
prolific|adj|producing a lot|плодовитый|өнімді|A prolific solver does twenty questions before breakfast.
prosaic|adj|ordinary and unimaginative|прозаичный|қарабайыр|The secret turned out to be prosaic: practice.
qualify|verb|to limit a claim|уточнять, ограничивать|шектеу, нақтылау|"Usually" qualifies a claim. "Always" gets you in trouble.
reconcile|verb|to make two things agree|примирять|келістіру|I cannot reconcile my confidence with my score.
refute|verb|to prove wrong|опровергать|теріске шығару|The data refute my theory that geometry is fake.
reluctant|adj|unwilling|неохотный|құлықсыз|Reluctant at first, she now does the daily five in bed.
resilient|adj|recovering quickly|стойкий|төзімді|Be resilient: module two does not know how module one felt.
scrutinize|verb|to examine closely|тщательно изучать|мұқият тексеру|Scrutinize the axis labels before the bars.
skeptical|adj|doubting|скептический|күмәнмен қарайтын|Stay skeptical of any option with "never" in it.
speculative|adj|based on guesses|умозрительный|жорамалға негізделген|My score prediction after three questions is speculative.
substantiate|verb|to back up with evidence|обосновывать|дәлелдеу|Substantiate your pick with a line from the text.
superfluous|adj|more than is needed|излишний|артық|The fourth energy drink was superfluous.
tentative|adj|not final|предварительный|алдын ала|My tentative answer is A, pending panic.
tenuous|adj|very weak or thin|слабый, шаткий|әлсіз|The link between that option and the text is tenuous.
undermine|verb|to weaken|подрывать|әлсірету|"Undermine" in the question means find what hurts the claim.
viable|adj|able to work|жизнеспособный|өміршең|Skipping transitions is not a viable plan.
`;

export const WORD_LIST: Word[] = SOURCE.trim().split('\n').map((row) => {
  const [word, part, meaning, ru, kk, example] = row.split('|');
  return { word, part, meaning, ru, kk, example };
});
