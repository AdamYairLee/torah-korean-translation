# 단봉낙타 · 양떼를 지켜라 3.21.0

[조작 데모](https://jewishkorean.com/shepherd-game/camel-demo.html)에서 마우스로 회전하고 휠로 거리를 조절합니다. W와 S로 전후 이동하고 A와 D로 방향을 바꿉니다. W와 Space를 함께 누르면 달립니다. 걷기와 달리기 버튼은 시험장 끝에서 멈춥니다. 터치 화면에서는 화살표를 누르거나 자동 보행을 선택할 수 있습니다. 초기화하면 출발 위치와 자세로 돌아옵니다.

저장소의 shepherd-game 폴더에서 `python3 -m http.server 8080`을 실행한 뒤 브라우저에서 http://localhost:8080/camel-demo.html 을 엽니다. 낙타와 시험장에 필요한 라이브러리는 Three.js r166과 같은 버전의 OrbitControls입니다. MIT 라이선스는 three-license.txt에 있습니다. 낙타 생성에는 외부 모델과 텍스처 파일을 사용하지 않습니다.

## 1단계 · 몸의 형태와 표면

[CamelRig.js](./CamelRig.js)의 `shape`에서 단면과 곡선을 조절합니다. 혹과 목이 이어지는 높이, 턱선과 입술, 무릎과 두 갈래 발끝의 굵기가 여기서 정해집니다. `skin`은 MeshStandardMaterial의 셰이더에 털 결, 미세 법선과 거칠기 변화, 가장자리의 역광과 따뜻한 반사광 근사를 추가합니다. 발목 쪽으로 밝아지는 모래색과 귀, 콧등의 가장자리 빛은 정점 속성으로 조정합니다. 움직이는 부위별로 지오메트리를 합쳐 드로 호출을 줄입니다.

`new CamelRig({mobile:true})`는 같은 관절 구조와 낮은 곡면 분할 수를 사용합니다. 본체와 고삐의 삼각형 수는 기본 27,520개, 모바일 12,586개입니다. 둘 다 메시가 22개입니다. 프레임 속도는 기기와 주변 장면에 따라 달라집니다.

## 2단계 · 자세와 접지

[CamelRig.js](./CamelRig.js)의 `constructor`에 회전 중심이 있습니다. 단위는 미터, 라디안, 초입니다. 로컬 +X가 전방이고 +Y가 위, −Z가 왼쪽입니다. 최상위 그룹에는 균일 배율과 Y축 회전을 적용합니다.

| 위치 | 조정 결과 |
| --- | --- |
| body, pelvis, chest, tail | 경사에 맞춘 몸통, 골반과 흉부의 엇갈림, 꼬리 흔들림 |
| neckBase, neckTop, head, jaw, ears | 목의 두 마디와 머리 회전, 씹기와 귀 움직임 |
| setHeadLookAt(yaw, pitch) | 양의 yaw는 왼쪽, 양의 pitch는 위쪽으로 시선을 돌립니다. |
| setBodyLean(pitch, roll) | 지형과 보행 동작에 앞뒤, 좌우 기울기를 더합니다. |
| updateProceduralGait(speed, turnRate, delta, groundHeightFn) | 위치를 옮긴 뒤 호출합니다. 속도는 m/s, 회전 속도는 rad/s입니다. groundHeightFn(x,z)는 월드 좌표 높이를 반환합니다. |
| solve | 각 다리의 지면과 두 방향 경사를 읽어 착지 위치를 정합니다. 두 마디의 굽힘각을 풀고 발바닥을 기울입니다. 순간 이동 뒤에는 resetContacts()로 이전 착지 지점을 지웁니다. |
| setLegAngles(id, upper, lower, foot) | 자동 보행을 적용한 뒤 특정 다리의 각도를 덮어씁니다. id는 frontLeft, frontRight, hindLeft, hindRight 중 하나입니다. |
| saddleSocket, adjustReins | 안장과 함께 움직이는 위치와 방향 기준점입니다. 머리나 안장을 수동으로 움직인 뒤 고삐를 다시 계산할 수 있습니다. |

[camel-demo.js](./camel-demo.js)의 frame과 [camel-demo.html](./camel-demo.html)의 조절기에서 움직임을 확인합니다. 수동으로 지정한 다리의 발바닥은 자유롭게 움직입니다. 지면 보정을 다시 확인할 때는 수동 조절을 끕니다.

## 3단계 · 실제 게임 연결

[game.js](./game.js)의 bringCamel은 남문 가축 상점 근처의 빈자리를 고른 뒤 결제합니다. 기본 가격은 500셰켈이며 존중 90 초과 시 450셰켈입니다. camelOwned와 camelRidden은 해당 게임의 저장 데이터에 기록됩니다. 기존 저장은 미구매 상태로 열립니다. 새 게임과 다른 기기에 자동 공유되지 않습니다.

boardCamel, camelFrame, stableCamel에서 탑승과 귀환을 처리합니다. F 또는 터치 버튼으로 타고 내립니다. 하차하거나 탑승 전 낙타에서 255 게임 단위보다 멀어지면 자동 보관하고, 다시 찾을 때는 돈을 받지 않습니다. 탑승 시 [gear.js](./gear.js)의 ridingCamel 자세가 손을 고삐 쪽으로 옮깁니다. 평지 주행 속도는 초당 480 게임 단위입니다. 발이 닿으면 onFootfall이 기존 대기 효과의 흙먼지를 호출합니다. 성 안과 깊은 물에는 탑승한 채 진입할 수 없습니다.

[landscape.js](./landscape.js)의 dressPen과 [i18n.js](./i18n.js)가 한국어, 영어, 히브리어 간판과 메뉴를 담당합니다. [travel.js](./travel.js)는 기존 강과 호수 양안의 중간을 따라 이동과 지도 핀을 제한합니다. 사해 남쪽 끝에서도 동쪽으로 우회할 수 없도록 끝점의 경계를 이어갑니다. 건너편 산지는 계속 보입니다.

`node tests/camel.mjs`로 경계, 관절과 지면 정렬, 구매와 재수령을 검사합니다. `node tests/market.mjs`와 `node tests/atlas.mjs`로 상점과 지도 변경을 함께 점검합니다.

## 3.21.0 · 남문 목재와 낙타 외형

1. [landscape.js](./landscape.js)의 penWood와 cedarMaterial에서 11장 판재와 한국어, 영어, 히브리어 간판 중 해당 언어의 각인을 같은 메시와 재질에 넣습니다. assets/terrain의 pen-oak, pen-grain, pen-wear는 각각 색, 접선 공간 노멀, 거칠기입니다. 모바일에서 이름에 -m이 들어간 파일만 요청합니다. 카메라에서 멀어지면 모따기와 판자 측면을 생략합니다.
2. [game.js](./game.js)의 samplePlayerSurface에서 발판 높이를 상점 원점보다 5단위 위에 맞춥니다. 전시된 양과 기둥의 충돌 범위는 유지합니다.
3. [CamelRig.js](./CamelRig.js)의 shape와 eye에서 혹 뒤의 골반과 허벅지, 눈꺼풀과 눈동자, 속눈썹을 만듭니다. 재갈과 턱, 가죽 안장 받침도 함께 조정했습니다. 데모와 게임이 같은 모듈을 불러옵니다.
