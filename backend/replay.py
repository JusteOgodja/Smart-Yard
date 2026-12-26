"""Original deterministic schematic scenes, not detector or railway controller."""
from .contracts import Event, Frame, Object, Run

RUNS = (
    Run(id="yard-morning",label="Yard A · single movement",frame_count=72,fps=6),
    Run(id="yard-crossing",label="Yard B · two parallel tracks",frame_count=84,fps=6),
)
BY_ID={run.id:run for run in RUNS}
WIDTH,HEIGHT=960,540

def _vehicle(track, index, count, lane, reverse=False):
    # Illustrative, precomputed annotations; confidence is a synthetic example, not a model score.
    x=40+int(710*index/max(1,count-1))
    if reverse: x=WIDTH-165-x
    return Object(id=track,label="train",bbox=(x, lane,165,54),confidence=0.93)

def frame_at(run: Run,index:int)->Frame:
    if not 0<=index<run.frame_count:
        raise IndexError("Frame outside replay")
    rails=[[(20,160),(940,160)],[(20,223),(940,223)],[(20,320),(940,320)],[(20,383),(940,383)]]
    objects=[_vehicle("TRAIN-01",index,run.frame_count,165)]
    if run.id=="yard-crossing":
        objects.append(_vehicle("TRAIN-02",index,run.frame_count,325,reverse=True))
    events=[]
    if index==0:
        events=[Event(kind="track_entered",description=f"{obj.id}: synthetic track initialized") for obj in objects]
    elif index==run.frame_count-1:
        events=[Event(kind="track_exited",description=f"{obj.id}: replay observation ended") for obj in objects]
    elif index%12==0:
        events=[Event(kind="track_visible",description=f"{obj.id}: track ID retained") for obj in objects]
    return Frame(run_id=run.id,index=index,time_s=round(index/run.fps,4),width=WIDTH,height=HEIGHT,objects=objects,rails=rails,events=events)
