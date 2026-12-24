import sys;sys.path.insert(0,'/home/claude/art/bl')
from look import *
bpy.ops.wm.open_mainfile(filepath='/home/claude/art/bl/quay.blend');mats(win=2.4)
for o in list(bpy.data.objects):
    if not o.name.startswith('F_'):o.hide_render=True
world((.07,.12,.24),.5)
for i in range(22):
    l=bpy.data.lights.new('f','POINT');l.energy=900;l.color=(1,.6,.28);l.shadow_soft_size=.3;o=bpy.data.objects.new('f',l);o.location=(-90+i*8.6,8,4.5);bpy.context.collection.objects.link(o)
s=cyc(20);s.render.film_transparent=True;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=187;c.clip_start=.1;c.clip_end=200;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(-.5,-60,12.5);o.rotation_euler=(math.pi/2,0,0);s.camera=o;s.render.resolution_x=4096;s.render.resolution_y=548;s.render.image_settings.color_mode='RGBA';s.render.filepath='/home/claude/art/far.png';s.view_settings.view_transform='Standard';bpy.ops.render.render(write_still=True)
