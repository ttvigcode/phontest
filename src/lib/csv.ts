import { SessionData } from "../types";

export const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const generateStudentCSV = (session: SessionData) => {
  const modeLabel = session.mode === 'identification' ? 'Identification' : 'Perception';
  let csv = "Student ID,Task Mode,List Assigned,Date,Word Displayed,Vowel,Word Type,Audio Played / Comparison Word,Expected Match,Student Answer,Is Correct,Times Listened,Reaction Time (ms),Time Spent (ms)\n";
  session.results.forEach((r) => {
    let expected = r.isMatch ? 'Yes' : 'No';
    if (session.mode === 'identification') {
      expected = r.presentedAudio;
    }
    csv += `"${session.studentId}","${modeLabel}","${session.listAssigned || 'N/A'}","${session.date}","${r.wordItem.text}","${r.wordItem.vowel}","${r.wordItem.type}","${r.presentedAudio}","${expected}","${r.studentAnswer}","${r.isCorrect}","${r.listenCount}","${r.reactionTimeMs || 0}","${r.timeSpentMs || 0}"\n`;
  });
  return csv;
};

export const generateGroupCSV = () => {
  const allSessions: SessionData[] = JSON.parse(localStorage.getItem("phonological_group_results") || "[]");
  const targetVowels = ["/i/ vs /ɪ/", "/æ/ vs /ɛ/"];
  
  let header = "Student ID,Task Mode,List Assigned,Date,Total Target Score,Total Targets,Total %,";
  targetVowels.forEach(v => {
    header += `${v} Score,${v} Total,${v} %,`;
  });
  let csv = header.slice(0, -1) + "\n";

  let groupTotalScore = 0;
  let groupTotalTargets = 0;
  let groupVowelStats: Record<string, { score: number, total: number }> = {
    "/i/ vs /ɪ/": { score: 0, total: 0 },
    "/æ/ vs /ɛ/": { score: 0, total: 0 }
  };

  allSessions.forEach((session) => {
    const modeLabel = session.mode === 'identification' ? 'Identification' : 'Perception';
    const targets = session.results.filter(r => r.wordItem.type === "target");
    const totalScore = targets.filter(r => r.isCorrect).length;
    const totalTargets = targets.length;
    const totalPercent = totalTargets > 0 ? ((totalScore / totalTargets) * 100).toFixed(2) : "0.00";
    
    groupTotalScore += totalScore;
    groupTotalTargets += totalTargets;

    let row = `"${session.studentId}","${modeLabel}","${session.listAssigned || 'N/A'}","${session.date}","${totalScore}","${totalTargets}","${totalPercent}%",`;
    
    targetVowels.forEach(v => {
      const vResults = targets.filter(r => r.wordItem.vowel === v);
      const vScore = vResults.filter(r => r.isCorrect).length;
      const vTotal = vResults.length;
      const vPercent = vTotal > 0 ? ((vScore / vTotal) * 100).toFixed(2) : "0.00";
      
      // Use existing stats if valid, fallback for old format compatibility
      if (!groupVowelStats[v]) groupVowelStats[v] = { score: 0, total: 0 };
      groupVowelStats[v].score += vScore;
      groupVowelStats[v].total += vTotal;
      
      row += `"${vScore}","${vTotal}","${vPercent}%",`;
    });
    csv += row.slice(0, -1) + "\n";
  });

  const overallPercent = groupTotalTargets > 0 ? ((groupTotalScore / groupTotalTargets) * 100).toFixed(2) : "0.00";
  const numSessions = allSessions.length || 1;
  let meanRow = `"GROUP MEANS","N/A","N/A","","${(groupTotalScore / numSessions).toFixed(2)}","${(groupTotalTargets / numSessions).toFixed(2)}","${overallPercent}%",`;
  
  targetVowels.forEach(v => {
    const vStats = groupVowelStats[v];
    const vMeanScore = (vStats.score / numSessions).toFixed(2);
    const vMeanTotal = (vStats.total / numSessions).toFixed(2);
    const vOverallPercent = vStats.total > 0 ? ((vStats.score / vStats.total) * 100).toFixed(2) : "0.00";
    meanRow += `"${vMeanScore}","${vMeanTotal}","${vOverallPercent}%",`;
  });

  csv += meanRow.slice(0, -1) + "\n";
  return csv;
};

export const saveSessionToGroup = (session: SessionData) => {
  const existing: SessionData[] = JSON.parse(localStorage.getItem("phonological_group_results") || "[]");
  existing.push(session);
  localStorage.setItem("phonological_group_results", JSON.stringify(existing));
};
