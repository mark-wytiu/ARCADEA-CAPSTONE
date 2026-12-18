import "./GamePageDetails.scss"

function GamePageDetails ({foundGame}) {
    return (
        <div className="page-details">
            <h3 className="page-details-genre">Genre: {foundGame.genre}</h3>
            {/* Games are saved with either `platforms` (array) or a single `platform` string */}
            <h3 className="page-details-platform">
                Platform: {[].concat(foundGame.platforms ?? foundGame.platform ?? []).filter(Boolean).join(', ')}
            </h3>
            <h3 className="page-details-description">Description: {foundGame.description}</h3>
        </div>
    )
    

}

export default GamePageDetails;