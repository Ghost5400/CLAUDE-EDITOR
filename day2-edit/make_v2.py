"""Builds the v2 overlay.html (cards over the video) from v1's CSS + new card CSS/markup."""
s = open('v1/overlay.html', encoding='utf-8').read()
head = s.split('</style>')[0]
head = head.replace("#cap{position:absolute;left:40px;width:1000px;top:1430px;height:230px;", "#cap{position:absolute;left:40px;width:1000px;top:1470px;height:210px;")
head = head.replace(".w{font-weight:900;font-size:80px;", ".w{font-weight:900;font-size:74px;")
head = head.replace("font-size:110px;letter-spacing:-2px;line-height:1}", "font-size:100px;letter-spacing:-2px;line-height:1}")
head += open('v2_cards.css', encoding='utf-8').read() + "\n"
body = open('v2_body.html', encoding='utf-8').read()
open('overlay.html', 'w', encoding='utf-8').write(head + body)
print('overlay v2 written')
