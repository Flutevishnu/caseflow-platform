# Notes

## Before : 
### DOM nodes ( dev mode )
- 8081

### gzip size : 
- dist/index.html                           0.48 kB │ gzip:   0.31 kB
- dist/assets/index-B_9LaNu6.css           22.81 kB │ gzip:   3.91 kB
- dist/assets/CaseNewPage-CaqGfe7B.js       0.17 kB │ gzip:   0.15 kB
- dist/assets/CaseDetailPage-C04ZhbvK.js    0.17 kB │ gzip:   0.16 kB
- dist/assets/CaseListPage-B3UW2OM7.js    100.38 kB │ gzip:  29.77 kB
- dist/assets/index-Dqt3H7HP.js           318.73 kB │ gzip: 100.76 kB

### Initial render (dev mode) : 
- commit 1, initial render of the shell : 15.1 ms
- commit 2, 1000 rows arrive : 285.5 ms
- total : 300.6 ms





## After 

### DOM Nodes ( dev mode )
- 222


### Render commits (dev mode, `?page_size=1000`)
- commit 1, initial render of the shell : 19 ms
- commit 2, 1000 rows arrive (CaseListPage) : 12.7 ms
- commit 3, virtualiser measures its container (VirtualTable) : 10.8 ms
- total : 42.5 ms (before: 300.6 ms)
- rows-arrive work (commits 2 + 3) : 23.5 ms (before: 285.5 ms)

### Bundle size
- dist/assets/CaseListPage.css     0.69 kB │ gzip:  0.32 kB (new)
- dist/assets/CaseListPage.js    136.18 kB │ gzip: 39.76 kB (before: 100.38 kB │ 29.77 kB)
- dist/assets/index.js           318.90 kB │ gzip: 100.86 kB (before: 318.73 kB │ 100.76 kB)
