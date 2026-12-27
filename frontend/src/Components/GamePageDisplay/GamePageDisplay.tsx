import "./GamePageDisplay.scss"
import { useMemo, useState, useEffect } from 'react';
import gameImg from "../../Assets/1784571.png";
import { getGameImageUrlCandidates } from '../../utils/imageSources';
import type { Game } from '../../types';



function GamePageDisplay ({foundGame}: { foundGame: Game }) {
    const imageCandidates = useMemo(
        () => getGameImageUrlCandidates(foundGame?.image, gameImg, { cdnWidth: 640 }),
        [foundGame?.image]
    );
    const [imageIndex, setImageIndex] = useState(0);
    const imageSrc = imageCandidates[imageIndex] || gameImg;

    useEffect(() => {
        setImageIndex(0);
    }, [foundGame?.image]);

    const handleImageError = () => {
        if (imageIndex < imageCandidates.length - 1) {
            setImageIndex((currentIndex) => currentIndex + 1);
        }
    };

    return (
        <img
            className="page-display-img"
            src={imageSrc}
            alt={foundGame?.title || "game_image"}
            width={640}
            height={360}
            loading="eager"
            decoding="async"
            // React 18 only accepts the lowercase attribute; its types only know the camelCase one.
            {...{ fetchpriority: 'high' }}
            onError={handleImageError}
        />
    )
}

export default GamePageDisplay;
