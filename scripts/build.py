"""data/news.json 으로 소식 상세 페이지(news/*.html)와 sitemap.xml 을 만든다.

사용법: python3 scripts/build.py
"""
import html
import json
import os
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://gamealarm.github.io"
TYPE_LABEL = {"update": "업데이트", "maint": "점검", "coupon": "쿠폰", "pickup": "픽업·이벤트"}
BADGE = {"update": "b-update", "maint": "b-maint", "coupon": "b-coupon", "pickup": "b-pickup"}

e = html.escape


def fmt_date(iso):
    y, m, d = (int(x) for x in iso.split("-"))
    return f"{y}년 {m}월 {d}일"


def page(item, game):
    points = "\n".join(f"        <li>{e(p)}</li>" for p in item["points"])
    facts = "\n".join(
        f'        <div class="row"><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in item.get("facts", [])
    )
    coupon = ""
    if item.get("code"):
        coupon = f'''
    <div class="coupon"><code id="code">{e(item["code"])}</code><button type="button" class="copy" id="copy">복사</button></div>'''
    blog = ""
    if item.get("blog"):
        blog = f'''
    <a class="bloglink" href="{e(item["blog"])}">
      <span style="flex:1"><small>자세한 공략</small><strong>게임위키 블로그에서 자세히 보기</strong></span>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1E3FCC" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
    </a>'''
    official = ""
    if item.get("official"):
        official = f'<a class="btn btn-dark" href="{e(item["official"])}">공식 공지 보기</a>'
    else:
        official = f'<a class="btn btn-dark" href="../?game={item["game"]}#feedtitle">다른 소식 보기</a>'
    note = e(item.get("note", "")) + (" " if item.get("note") else "")
    desc = e(item["summary"])
    title = e(f'{game["name"]} {item["title"]}')
    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | 게임알람</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="article">
<meta property="og:image" content="{e(game["image"])}">
<meta property="og:url" content="{SITE}/news/{item["id"]}.html">
<link rel="canonical" href="{SITE}/news/{item["id"]}.html">
<link rel="icon" href="../assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/style.css?v=5">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5321167952437987" crossorigin="anonymous"></script>
<meta name="google-adsense-account" content="ca-pub-5321167952437987">
</head>
<body>
<header class="topbar">
  <div class="wrap">
    <a class="logo" href="../">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2F5BFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
      게임알람
    </a>
    <a class="toplink" href="../#feedtitle">내 소식</a>
  </div>
</header>
<main class="wrap">
  <a class="back" href="../?game={item["game"]}#feedtitle">‹ {e(game["name"])} 소식 목록</a>
  <article class="art">
    <div class="meta">
      <span class="gicon" style="width:28px;height:28px;border-radius:8px;background:{game["color"]}" aria-hidden="true">{e(game["initial"])}</span>
      <span class="gtag">{e(game["name"])}</span>
      <span class="badge {BADGE[item["type"]]}">{TYPE_LABEL[item["type"]]}</span>
      <span class="date">{fmt_date(item["date"])}</span>
    </div>
    <h1>{e(item["title"])}</h1>
    <figure class="hero-img"><img src="{e(game["image"])}" alt="{e(game["name"])} 대표 이미지" referrerpolicy="no-referrer"><a class="credit" href="{e(game["video"])}" rel="noopener" target="_blank">이미지: {e(game["credit"])} 영상</a></figure>{coupon}
    <section class="sum" aria-labelledby="sum">
      <h2 id="sum">3줄 요약</h2>
      <ol>
{points}
      </ol>
    </section>
    <section class="facts" aria-labelledby="facts">
      <h2 id="facts">한눈에 보기</h2>
      <dl>
{facts}
      </dl>
    </section>{blog}
    <div class="btns">
      <button type="button" class="btn btn-line" id="share">공유하기</button>
      {official}
    </div>
    <p class="note">{note}요약은 공식 공지와 발표를 바탕으로 정리했어요. 정확한 내용은 공식 공지를 확인해 주세요.</p>
  </article>
</main>
<footer class="foot"><div class="wrap">게임알람 · 자세한 공략은 <a href="https://gamewiki.tistory.com/">게임위키 블로그</a><br><a href="../about.html">사이트 소개</a> · <a href="../privacy.html">개인정보처리방침</a></div></footer>
<script>
(function(){{
  var c=document.getElementById('copy');
  if(c)c.addEventListener('click',function(){{var t=document.getElementById('code').textContent;var d=function(){{c.textContent='복사됨'}};if(navigator.clipboard)navigator.clipboard.writeText(t).then(d,d);else d();}});
  document.getElementById('share').addEventListener('click',function(){{
    var b=this;var u=location.href;
    if(navigator.share)navigator.share({{title:document.title,url:u}}).catch(function(){{}});
    else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){{b.textContent='링크 복사됨'}});
  }});
}})();
</script>
</body>
</html>
'''


def main():
    with open(os.path.join(ROOT, "data", "news.json"), encoding="utf-8") as f:
        data = json.load(f)
    games = {g["id"]: g for g in data["games"]}
    out = os.path.join(ROOT, "news")
    os.makedirs(out, exist_ok=True)
    keep = set()
    for item in data["news"]:
        name = item["id"] + ".html"
        keep.add(name)
        with open(os.path.join(out, name), "w", encoding="utf-8") as f:
            f.write(page(item, games[item["game"]]))
    for name in os.listdir(out):
        if name.endswith(".html") and name not in keep:
            os.remove(os.path.join(out, name))
    today = date.today().isoformat()
    urls = [f"  <url><loc>{SITE}/</loc><lastmod>{today}</lastmod></url>",
            f"  <url><loc>{SITE}/about.html</loc></url>"]
    for item in data["news"]:
        urls.append(f'  <url><loc>{SITE}/news/{item["id"]}.html</loc></url>')
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        f.write("\n".join(urls) + "\n</urlset>\n")
    print(f"{len(data['news'])}개 소식 페이지를 만들었어요.")


if __name__ == "__main__":
    main()
