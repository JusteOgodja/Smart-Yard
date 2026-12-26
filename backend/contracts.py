"""Validated, bounded replay contract, explicit synthetic provenance."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

class StrictModel(BaseModel):
    model_config=ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)

class Object(StrictModel):
    id: str = Field(min_length=1,max_length=40)
    label: Literal["train"]
    bbox: tuple[int,int,int,int]
    confidence: float = Field(ge=0,le=1)

class Event(StrictModel):
    kind: Literal["track_entered","track_visible","track_exited"]
    description: str = Field(min_length=1,max_length=160)

class Frame(StrictModel):
    run_id: str
    index: int = Field(ge=0)
    time_s: float = Field(ge=0)
    width: int = Field(gt=0,le=1920)
    height: int = Field(gt=0,le=1080)
    objects: list[Object] = Field(max_length=20)
    rails: list[list[tuple[int,int]]] = Field(max_length=12)
    events: list[Event] = Field(max_length=20)
    synthetic: Literal[True] = True

    @model_validator(mode="after")
    def verify_geometry(self):
        ids=set()
        for obj in self.objects:
            x,y,w,h=obj.bbox
            if obj.id in ids or min(x,y)<0 or min(w,h)<=0 or x+w>self.width or y+h>self.height:
                raise ValueError("Invalid or duplicate bounding box")
            ids.add(obj.id)
        for rail in self.rails:
            if not 2<=len(rail)<=80:
                raise ValueError("Rail requires 2–80 points")
            if any(not (0<=x<=self.width and 0<=y<=self.height) for x,y in rail):
                raise ValueError("Rail point outside frame")
        return self

class Run(StrictModel):
    id: str
    label: str
    frame_count: int = Field(gt=0,le=600)
    fps: int = Field(gt=0,le=30)
    synthetic: Literal[True] = True
