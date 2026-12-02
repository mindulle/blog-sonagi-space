# 지식 지도 규칙

지식 지도는 "많이 보여주는" 도판이 아니라 **읽을 수 있는 도판**이다. 노드가 예산을 넘으면 그래프가 아니라 실타래가 된다.

## 1. 범위

- 지도는 **발행 노트 + 1-hop 이웃**만 그린다.
- 전체 볼트(`data/wiki-graph.json`, 약 21,000 노드)는 블로그 지면이 아니다. 블로그에서 전체 지도를 열지 않는다. 필요하면 llm-wiki 쪽 도구가 맡는다.
- `private` 노드는 이웃으로도 포함하지 않는다.

## 2. 예산

| 항목        | 값      | 넘으면                                                           |
| ----------- | ------- | ---------------------------------------------------------------- |
| 노트당 이웃 | **8**   | `hiddenNeighbors`에 개수를 남기고 `+N` 노드로 표시               |
| 전체 노드   | **120** | 차수가 낮은 이웃부터 자른다 (발행 노트는 항상 유지)              |
| 기본 표시   | **60**  | `확장` 버튼으로 120까지 연다                                     |
| 힘 렌더링   | **200** | 200을 넘기면 force graph를 쓰지 않는다. 클러스터나 목록으로 대체 |

예산은 상한이지 목표가 아니다. 현재 블로그는 14노트 + 이웃 2개 = 16노드, 7링크다.

## 3. 데이터

| 파일                     | 용도                                     | 크기   |
| ------------------------ | ---------------------------------------- | ------ |
| `data/wiki-graph.json`   | llm-wiki 동결 자산. 빌드 입력으로만 쓴다 | 약 8MB |
| `public/blog-graph.json` | 지면에 실제로 내려보내는 지도            | 수 KB  |

`data/`는 `public/`이 아니므로 배포되지 않는다. 볼트 전체는 빌드 입력으로만 존재하고, 클라이언트는 `blog-graph.json`만 받는다.

`scripts/generate-blog-graph.mjs`가 `content/notes`와 `data/wiki-graph.json`을 읽어 `public/blog-graph.json`을 만든다. `prebuild`와 `build`에서 `enrich-graph.mjs` 다음에 실행된다.

블로그 컴포넌트는 절대 `wiki-graph.json`을 직접 fetch하지 않는다. `blog-graph.json`만 읽는다.

## 4. 표시

- 라벨은 hover한 노드와 그 이웃에만 붙인다. 상시 라벨은 확대(`globalScale > 1.8`)에서만.
- 잘린 이웃은 `+N` 더미 노드 하나로 접는다. 개별 노드를 억지로 그리지 않는다.
- `LocalGraph`는 글 상세의 1-hop만 보여주고, 같은 예산을 따른다.

## 5. 검증

```bash
node scripts/generate-blog-graph.mjs
node -e "const g=require('./public/blog-graph.json');console.log(g.nodes.length,g.links.length)"
```

- [ ] `blog-graph.json`이 120노드 이하인가
- [ ] `private` 노드가 없는가
- [ ] 글 상세에서 8MB 파일을 요청하지 않는가 (Network 탭)
- [ ] `/wiki-graph.json`이 404인가 (public에서 내려갔는가)
- [ ] 지도가 열린 상태에서 노드 수가 60 이하인가
