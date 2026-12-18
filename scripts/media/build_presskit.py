"""Rebuild the public ZIP from the approved files only."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / '展示素材'
ARCHIVE = KIT / 'Design-Collector-素材包.zip'
POSTERS = ('01-cover', '02-archive', '03-preview', '04-package', '05-forma')
FILES = [
    '素材说明.md', '分享文案.md',
    *(f'01-作品图集/{fmt}/{name}.{fmt.lower()}' for fmt in ('WebP', 'PNG') for name in POSTERS),
    '01-作品图集/项目封面.jpg',
    '02-宣传片/宣传片-12秒-网页.mp4', '02-宣传片/宣传片-12秒-高清.mp4',
    '02-宣传片/宣传片封面.jpg', '02-宣传片/项目预览.gif',
    '03-操作实录/操作实录-42秒.mp4', '03-操作实录/操作实录-42秒.zh.vtt',
    '03-操作实录/实录封面.jpg',
    '04-界面截图/产品介绍页-桌面.jpg', '04-界面截图/产品介绍页-手机.jpg',
    '04-界面截图/素材库浏览.jpg', '04-界面截图/动效详情.jpg', '04-界面截图/添加素材.jpg',
    '05-在线入口/产品介绍.webloc', '05-在线入口/在线体验.webloc', '05-在线入口/GitHub仓库.webloc',
]


def build():
    media = ROOT / 'showcase' / 'media'
    shared = {
        **{f'01-作品图集/WebP/{name}.webp': f'{name}.webp' for name in POSTERS},
        '02-宣传片/宣传片-12秒-网页.mp4': 'motion-reel.mp4',
        '03-操作实录/操作实录-42秒.mp4': 'walkthrough.mp4',
        '03-操作实录/操作实录-42秒.zh.vtt': 'walkthrough.zh.vtt',
    }
    for local, public in shared.items():
        if (KIT / local).read_bytes() != (media / public).read_bytes():
            raise ValueError(f'{local} differs from showcase/media/{public}')
    temporary = ARCHIVE.with_suffix('.zip.tmp')
    try:
        with ZipFile(temporary, 'w') as archive:
            for name in FILES:
                # Fixed metadata keeps repeated builds identical across checkouts.
                info = ZipInfo(name)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, (KIT / name).read_bytes())
        with ZipFile(temporary) as archive:
            if archive.namelist() != FILES or archive.testzip() is not None:
                raise ValueError('Invalid press kit')
        temporary.replace(ARCHIVE)
    finally:
        temporary.unlink(missing_ok=True)
    print(f'{ARCHIVE.name}  {len(FILES)} files  {ARCHIVE.stat().st_size:,} bytes')


if __name__ == '__main__':
    build()
