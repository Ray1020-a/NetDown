# 配樂與音效

《訊號消失的三十二天》的配樂由 Claude 以程式編曲，方法依照 [YC815/real-sample-score](https://github.com/YC815/real-sample-score)（MIT）：全部使用真實錄音，沒有振盪器或噪音產生器。

重新算圖：`python score.py <tide|still|neighbors|splice|sfx> <Freesound mp3 資料夾> <輸出資料夾>`（需要 macOS 與 GarageBand 音色庫；套件 numpy、scipy、soundfile、librosa、pyloudnorm）。

## 量測結果

| 曲 | 循環長度 | LUFS | True peak | 最大音高誤差 | 人味偏移標準差 |
|---|---|---|---|---|---|
| tide | 45.7 秒 | -18.0 | -3.6 dB | 15.3 音分 | 12.6 ms |
| still | 43.6 秒 | -20.0 | -7.4 dB | 10.9 音分 | 9.8 ms |
| neighbors | 40.0 秒 | -18.0 | -3.6 dB | 18.0 音分 | 11.6 ms |
| splice | 48.0 秒 | -17.0 | -2.3 dB | 15.3 音分 | 11.8 ms |

以上只有數字驗證，尚未經過人耳試聽。

## 取樣來源

Freesound，全部為 CC0 1.0（2026-12-31 逐頁確認）：

| ID | 名稱 | 作者 | 用在 |
|---|---|---|---|
| [113361](https://freesound.org/s/113361/) | shipcreaks1.wav | deleted_user_1371021 | still |
| [331047](https://freesound.org/s/331047/) | Kalimba (C-note) | foochie_foochie | tide、still、neighbors、splice、sfx |
| [352295](https://freesound.org/s/352295/) | Headless tambourine 05 | cabled_mess | neighbors |
| [353125](https://freesound.org/s/353125/) | Paper Rustle | BenjaminNelan | sfx |
| [416288](https://freesound.org/s/416288/) | Empty Beer Bottles Clinking, Clanking.wav | Fugeni | neighbors |
| [448155](https://freesound.org/s/448155/) | ShakerSal(07).wav | fernandolins86 | neighbors、splice |
| [487840](https://freesound.org/s/487840/) | Metal_Pipe_03.wav | BenDrain | sfx |
| [506913](https://freesound.org/s/506913/) | Bottle_Clink.mp3 | schoman3 | tide、neighbors、sfx |
| [625094](https://freesound.org/s/625094/) | radio_static_02.flac | wwstudioswastaken | still、sfx |
| [652594](https://freesound.org/s/652594/) | Vintage Radio Tuning 7.WAV | exsil | sfx |
| [659909](https://freesound.org/s/659909/) | Kalimba.wav | PanPiper5 | tide、still、neighbors、splice、sfx |
| [674811](https://freesound.org/s/674811/) | guitar body kick | leaving.february | neighbors、splice、sfx |
| [683952](https://freesound.org/s/683952/) | Kalimba Notes | eqavox | tide、still、neighbors、splice、sfx |
| [690300](https://freesound.org/s/690300/) | Flashlight Switch Click | Ralph0o7 | sfx |
| [742356](https://freesound.org/s/742356/) | SingleKnock_Wood | NoisyRedFox | tide、neighbors、splice |
| [819474](https://freesound.org/s/819474/) | Waves Lapping a Pebbled Beach | apintofmild | tide、still、splice |
| [822501](https://freesound.org/s/822501/) | Surf with buoy bell | KM10 | tide、still |
| [842480](https://freesound.org/s/842480/) | Switch-090 | Moulaythami | still、sfx |
| [867456](https://freesound.org/s/867456/) | Waboba Moon Ball Water Splash 1 | qubodup | sfx |
| [882934](https://freesound.org/s/882934/) | Foghorn | Qvantor | sfx |

有音高的樂器：GarageBand 的 Alto Sax、String Ensemble、French Horns、Upright Jazz Bass，以及 Logic 的 EPiano Mrk II。殘響使用 Apple 脈衝響應。Apple 允許在原創作品中使用這些音色，但不得單獨散布取樣；本專案只包含完成的混音。
