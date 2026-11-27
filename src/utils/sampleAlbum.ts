import type { AlbumPageItem } from '../types/album';
import sampleAlleyUrl from '../assets/images/sample_alley_morning_1795738785955.jpg';
import sampleCoastalUrl from '../assets/images/sample_coastal_horizon_1795738785996.jpg';
import sampleTableUrl from '../assets/images/sample_sunlit_table_1795738786409.jpg';

interface SampleDefinition {
  url: string;
  fileName: string;
  title: string;
  description: string;
  width: number;
  height: number;
}

const SAMPLES: SampleDefinition[] = [
  {
    url: sampleAlleyUrl,
    fileName: 'morning_alley.jpg',
    title: '오래된 돌담길의 아침',
    description:
      '이른 아침, 골목 돌벽 위로 부드러운 햇살과 나뭇잎 그림자가 길게 드리워졌습니다. 하루가 천천히 시작되던 고요한 산책의 기록입니다.',
    width: 1408,
    height: 1056,
  },
  {
    url: sampleCoastalUrl,
    fileName: 'coastal_horizon.jpg',
    title: '해질녘 검은 바위 해안',
    description:
      '낮은 바다 안개가 능선을 감싸고 수평선 너머로 노을이 번지던 시간. 파도 소리만 남은 해안 산책로 끝에서 잠시 걸음을 멈추었습니다.',
    width: 1408,
    height: 1056,
  },
  {
    url: sampleTableUrl,
    fileName: 'sunlit_table.jpg',
    title: '창가의 오후와 작은 기록',
    description:
      '따뜻한 흙빛 도자기 잔에 담긴 커피 한 모금, 그리고 여행 중 떠올랐던 문장들을 적어 내려간 린넨 노트.',
    width: 1056,
    height: 1408,
  },
];

export function createSamplePages(): AlbumPageItem[] {
  const baseTime = Date.now();
  return SAMPLES.map((sample, index) => ({
    id: `sample-${baseTime}-${index}`,
    imageDataUrl: sample.url,
    fileName: sample.fileName,
    title: sample.title,
    description: sample.description,
    width: sample.width,
    height: sample.height,
    createdAt: baseTime + index,
  }));
}
