const gamesUrl = "http://zaddy.ftp.sh";

function moreGamesLink(position) {
  return `<a class="dc-note ${position}" href="${gamesUrl}" target="_blank" rel="noopener" data-nav data-more-games><span class="dc-t">Play more games</span></a>`;
}

export const moreGamesTitleHTML = () => moreGamesLink("t-dc");
export const moreGamesPauseHTML = () => moreGamesLink("p-dc");
