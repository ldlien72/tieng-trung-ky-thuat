/* Branching conversation scenarios — textbook dialogues + Excel/bonus (labeled bổ sung) */
(function(w){
  function L(zh,py,vi,extra){ return Object.assign({zh:zh,py:py,vi:vi}, extra||{}); }
  function N(npc, expect, hint, tips, sayAfter){
    return {npc:npc, expect:expect, hint:hint||'', tipFormal:(tips&&tips.formal)||'', tipColloquial:(tips&&tips.colloq)||'', sayAfter:sayAfter||null};
  }

  const S=[
    {
      id:'chao-hoi', title:'Chào hỏi', title_zh:'问好', level:1, src:'textbook', lesson:1, topic:'greetings',
      start:'s1',
      nodes:{
        s1:N(L('你好！','Nǐ hǎo!','Xin chào!'),[
          L('你好！','Nǐ hǎo!','Xin chào!',{tags:['colloquial'],next:'end'}),
          L('你好啊！','Nǐ hǎo a!','Chào nhé (có 啊, tự nhiên hơn)',{tags:['colloquial'],next:'end'}),
          L('您好！','Nín hǎo!','Chào ngài (lịch sự)',{tags:['formal'],next:'end'}),
          L('您好啊！','Nín hǎo a!','Chào ngài ạ',{tags:['formal'],next:'end'})
        ],'Hãy chào lại.',{formal:'Với thầy cô, cấp trên hoặc người lớn tuổi, dùng 您好.',colloq:'Với bạn bè đồng nghiệp, 你好 hoặc 你好啊 nghe tự nhiên.'})
      }
    },
    {
      id:'ban-khong', title:'Bạn bận không?', title_zh:'你忙吗？', level:1, src:'textbook', lesson:2, topic:'greetings',
      start:'s1',
      nodes:{
        s1:N(L('你忙吗？','Nǐ máng ma?','Bạn bận không?'),[
          L('很忙。','Hěn máng.','Rất bận.',{tags:['textbook'],next:'s2'}),
          L('忙。','Máng.','Bận.',{tags:['colloquial'],next:'s2'}),
          L('忙啊。','Máng a.','Bận đấy (có 啊).',{tags:['colloquial'],next:'s2'}),
          L('不太忙。','Bú tài máng.','Không bận lắm.',{tags:['textbook'],next:'s2a'}),
          L('不忙。','Bù máng.','Không bận.',{tags:['colloquial'],next:'s2a'})
        ],'Trả lời bạn bận hay không.',{formal:'Trả lời đủ câu: 很忙 / 不太忙.',colloq:'Nói ngắn 忙 / 不忙 cũng tự nhiên. Thêm 啊 cho thân mật.'}),
        s2:N(L('汉语难吗？','Hànyǔ nán ma?','Tiếng Hán có khó không?'),[
          L('不太难。','Bú tài nán.','Không khó lắm.',{tags:['textbook'],next:'end'}),
          L('不难。','Bù nán.','Không khó.',{tags:['colloquial'],next:'end'}),
          L('很难。','Hěn nán.','Rất khó.',{tags:['textbook'],next:'end'}),
          L('难。','Nán.','Khó.',{tags:['colloquial'],next:'end'})
        ],'Trả lời tiếng Hán có khó không.'),
        s2a:N(L('汉语难吗？','Hànyǔ nán ma?','Tiếng Hán có khó không?'),[
          L('不太难。','Bú tài nán.','Không khó lắm.',{tags:['textbook'],next:'end'}),
          L('不难。','Bù nán.','Không khó.',{tags:['colloquial'],next:'end'}),
          L('很难。','Hěn nán.','Rất khó.',{tags:['textbook'],next:'end'})
        ],'Trả lời tiếng Hán có khó không.')
      }
    },
    {
      id:'mai-gap', title:'Ngày mai gặp lại', title_zh:'明天见', level:1, src:'textbook', lesson:3, topic:'greetings',
      start:'s1',
      nodes:{
        s1:N(L('明天见！','Míngtiān jiàn!','Ngày mai gặp lại!'),[
          L('明天见！','Míngtiān jiàn!','Ngày mai gặp lại!',{tags:['textbook'],next:'end'}),
          L('明天见啊！','Míngtiān jiàn a!','Mai gặp nhé.',{tags:['colloquial'],next:'end'}),
          L('再见！','Zàijiàn!','Tạm biệt!',{tags:['textbook'],next:'end'})
        ],'Hãy chào tạm biệt lại.')
      }
    },
    {
      id:'xin-loi', title:'Xin lỗi', title_zh:'对不起', level:1, src:'textbook', lesson:4, topic:'greetings',
      start:'s1',
      nodes:{
        s1:N(L('对不起！','Duìbuqǐ!','Xin lỗi!'),[
          L('没关系！','Méi guānxi!','Không sao!',{tags:['textbook'],next:'end'}),
          L('没关系。','Méi guānxi.','Không sao.',{tags:['textbook'],next:'end'}),
          L('没什么。','Méi shénme.','Không có gì. (Bài 11)',{tags:['textbook'],next:'end'})
        ],'Người kia đang xin lỗi — hãy đáp lại.',{formal:'没关系 là cách đáp chuẩn trong giáo trình.',colloq:'没什么 (Bài 11) cũng tự nhiên, ngắn hơn một chút.'})
      }
    },
    {
      id:'di-dau', title:'Bạn đi đâu?', title_zh:'你去哪儿', level:2, src:'textbook', lesson:4, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('你去哪儿？','Nǐ qù nǎr?','Bạn đi đâu?'),[
          L('我去天安门。','Wǒ qù Tiān’ānmén.','Tôi đi Thiên An Môn.',{tags:['textbook'],next:'s2'}),
          L('我回学校。','Wǒ huí xuéxiào.','Tôi về trường.',{tags:['textbook'],next:'s3'}),
          L('我去银行。','Wǒ qù yínháng.','Tôi đi ngân hàng.',{tags:['textbook'],next:'s3'}),
          L('我去邮局。','Wǒ qù yóujú.','Tôi đi bưu điện.',{tags:['textbook'],next:'s3'})
        ],'Nói bạn đi đâu (theo các câu trong Bài 3–4).'),
        s2:N(L('你去不去？','Nǐ qù bu qù?','Bạn có đi không?'),[
          L('不去，我回学校。','Bú qù, wǒ huí xuéxiào.','Không đi, tôi về trường.',{tags:['textbook'],next:'s4'}),
          L('不去。','Bú qù.','Không đi.',{tags:['colloquial'],next:'s4'}),
          L('去。','Qù.','Đi.',{tags:['colloquial'],next:'s4'}),
          L('我去。','Wǒ qù.','Tôi đi.',{tags:['textbook'],next:'s4'})
        ],'Trả lời có đi cùng không.'),
        s3:N(L('好，再见！','Hǎo, zàijiàn!','Được, tạm biệt!'),[
          L('再见！','Zàijiàn!','Tạm biệt!',{tags:['textbook'],next:'end'}),
          L('明天见！','Míngtiān jiàn!','Ngày mai gặp lại!',{tags:['textbook'],next:'end'})
        ],'Chào tạm biệt.'),
        s4:N(L('再见！','Zàijiàn!','Tạm biệt!'),[
          L('再见！','Zàijiàn!','Tạm biệt!',{tags:['textbook'],next:'end'}),
          L('明天见！','Míngtiān jiàn!','Ngày mai gặp lại!',{tags:['textbook'],next:'end'})
        ],'Chào tạm biệt.')
      }
    },
    {
      id:'gioi-thieu', title:'Giới thiệu và chào thầy', title_zh:'这是王老师', level:2, src:'textbook', lesson:5, topic:'intro',
      start:'s1',
      nodes:{
        s1:N(L('这是王老师，这是我爸爸。','Zhè shì Wáng lǎoshī, zhè shì wǒ bàba.','Đây là thầy Vương, đây là bố tôi.'),[
          L('王老师，您好！','Wáng lǎoshī, nín hǎo!','Thầy Vương, chào ngài!',{tags:['formal','textbook'],next:'s2'}),
          L('您好！','Nín hǎo!','Chào ngài!',{tags:['formal'],next:'s2'}),
          L('老师好！','Lǎoshī hǎo!','Chào thầy/cô!',{tags:['formal'],next:'s2'})
        ],'Chào thầy Vương cho lịch sự.',{formal:'Với thầy cô hãy dùng 您好, không dùng 你好.',colloq:''}),
        s2:N(L('您好！请进！请坐！请喝茶！','Nín hǎo! Qǐng jìn! Qǐng zuò! Qǐng hē chá!','Ngài khỏe! Mời vào! Mời ngồi! Mời uống trà!'),[
          L('谢谢！','Xièxie!','Cảm ơn!',{tags:['textbook'],next:'s3'}),
          L('谢谢您！','Xièxie nín!','Cảm ơn ngài!',{tags:['formal'],next:'s3'})
        ],'Đáp lại lời mời.'),
        s3:N(L('不客气！工作忙吗？','Bú kèqi! Gōngzuò máng ma?','Không có gì! Công việc có bận không?'),[
          L('不太忙。','Bú tài máng.','Không bận lắm.',{tags:['textbook'],next:'s4'}),
          L('很忙。','Hěn máng.','Rất bận.',{tags:['textbook'],next:'s4'}),
          L('忙。','Máng.','Bận.',{tags:['colloquial'],next:'s4'})
        ],'Trả lời về công việc.'),
        s4:N(L('身体好吗？','Shēntǐ hǎo ma?','Sức khỏe có tốt không?'),[
          L('很好！','Hěn hǎo!','Rất tốt!',{tags:['textbook'],next:'end'}),
          L('很好。','Hěn hǎo.','Rất tốt.',{tags:['textbook'],next:'end'}),
          L('好。','Hǎo.','Tốt.',{tags:['colloquial'],next:'end'})
        ],'Trả lời về sức khỏe.')
      }
    },
    {
      id:'hoi-ten', title:'Hỏi tên và quốc tịch', title_zh:'你叫什么名字？', level:2, src:'textbook', lesson:6, topic:'intro',
      start:'s1',
      nodes:{
        s1:N(L('请问，你贵姓？','Qǐngwèn, nǐ guìxìng?','Xin hỏi, quý danh của bạn?'),[
          L('我姓张。','Wǒ xìng Zhāng.','Tôi họ Trương.',{tags:['textbook'],next:'s2'}),
          L('我姓李。','Wǒ xìng Lǐ.','Tôi họ Lý.',{tags:['textbook'],next:'s2'}),
          L('我姓王。','Wǒ xìng Wáng.','Tôi họ Vương.',{tags:['textbook'],next:'s2'})
        ],'Họ của bạn? Có thể dùng họ trong giáo trình (张 / 李 / 王).',{formal:'你贵姓？ là cách hỏi họ lịch sự. Đáp: 我姓…',colloq:''}),
        s2:N(L('你叫什么名字？','Nǐ jiào shénme míngzi?','Bạn tên gì?'),[
          L('我叫张东。','Wǒ jiào Zhāng Dōng.','Tôi tên Trương Đông.',{tags:['textbook'],next:'s3'}),
          L('我叫玛丽。','Wǒ jiào Mǎlì.','Tôi tên Mary.',{tags:['textbook'],next:'s3'}),
          L('我叫麦克。','Wǒ jiào Màikè.','Tôi tên Mike.',{tags:['textbook'],next:'s3'})
        ],'Nói tên (có thể dùng tên nhân vật trong bài).'),
        s3:N(L('你是哪国人？','Nǐ shì nǎ guó rén?','Bạn là người nước nào?'),[
          L('我是中国人。','Wǒ shì Zhōngguó rén.','Tôi là người Trung Quốc.',{tags:['textbook'],next:'s4'}),
          L('我是美国人。','Wǒ shì Měiguó rén.','Tôi là người Mỹ.',{tags:['textbook'],next:'s4'}),
          L('我是韩国人。','Wǒ shì Hánguó rén.','Tôi là người Hàn Quốc.',{tags:['textbook'],next:'s4'}),
          L('我是越南人。','Wǒ shì Yuènán rén.','Tôi là người Việt Nam. (bổ sung: 越南)',{tags:['bosung'],next:'s4'})
        ],'Nói quốc tịch. “Tôi là người Việt Nam” dùng từ bổ sung 越南.'),
        s4:N(L('你学习什么？','Nǐ xuéxí shénme?','Bạn học gì?'),[
          L('我学习汉语。','Wǒ xuéxí Hànyǔ.','Tôi học tiếng Hán.',{tags:['textbook'],next:'end'}),
          L('学汉语。','Xué Hànyǔ.','Học tiếng Hán.',{tags:['colloquial'],next:'end'})
        ],'Nói bạn học gì.')
      }
    },
    {
      id:'an-gi', title:'Bạn ăn gì?', title_zh:'你吃什么', level:3, src:'textbook', lesson:7, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('中午你去哪儿吃饭？','Zhōngwǔ nǐ qù nǎr chī fàn?','Trưa này bạn đi đâu ăn?'),[
          L('我去食堂。','Wǒ qù shítáng.','Tôi đến nhà ăn.',{tags:['textbook'],next:'s2'}),
          L('去食堂。','Qù shítáng.','Đến nhà ăn.',{tags:['colloquial'],next:'s2'})
        ],'Nói nơi bạn ăn trưa.'),
        s2:N(L('你吃什么？','Nǐ chī shénme?','Bạn ăn gì?'),[
          L('我吃馒头。','Wǒ chī mántou.','Tôi ăn màn thầu.',{tags:['textbook'],next:'s3'}),
          L('我吃米饭。','Wǒ chī mǐfàn.','Tôi ăn cơm.',{tags:['textbook'],next:'s3'}),
          L('我吃饺子。','Wǒ chī jiǎozi.','Tôi ăn há cảo / sủi cảo.',{tags:['textbook'],next:'s3'}),
          L('我吃包子。','Wǒ chī bāozi.','Tôi ăn bánh bao.',{tags:['textbook'],next:'s3'}),
          L('我吃面条。','Wǒ chī miàntiáo.','Tôi ăn mì sợi.',{tags:['textbook'],next:'s3'})
        ],'Chọn món có trong Bài 7.'),
        s3:N(L('你喝什么？','Nǐ hē shénme?','Bạn uống gì?'),[
          L('我要一碗鸡蛋汤。','Wǒ yào yì wǎn jīdàn tāng.','Tôi muốn một bát canh trứng.',{tags:['textbook'],next:'end'}),
          L('我喝啤酒。','Wǒ hē píjiǔ.','Tôi uống bia.',{tags:['textbook'],next:'end'}),
          L('不喝。','Bù hē.','Không uống.',{tags:['textbook'],next:'end'})
        ],'Nói bạn uống gì, hoặc không uống.')
      }
    },
    {
      id:'mua-sam', title:'Mua hoa quả', title_zh:'苹果一斤多少钱', level:3, src:'textbook', lesson:8, topic:'shopping',
      start:'s1',
      nodes:{
        s1:N(L('你买什么？','Nǐ mǎi shénme?','Bạn mua gì?'),[
          L('我买水果。','Wǒ mǎi shuǐguǒ.','Tôi mua hoa quả.',{tags:['textbook'],next:'s2'}),
          L('我买苹果。','Wǒ mǎi píngguǒ.','Tôi mua táo.',{tags:['textbook'],next:'s2'})
        ],'Nói bạn muốn mua gì.'),
        s2:N(L('苹果一斤多少钱？三块。','Píngguǒ yì jīn duōshao qián? Sān kuài.','Một cân táo bao nhiêu tiền? Ba đồng.'),[
          L('三块？太贵了。两块五吧。','Sān kuài? Tài guì le. Liǎng kuài wǔ ba.','Ba đồng? Đắt quá. Hai đồng rưỡi nhé.',{tags:['textbook','colloquial'],next:'s3'}),
          L('太贵了。','Tài guì le.','Đắt quá.',{tags:['textbook','colloquial'],next:'s3'}),
          L('好，我买五斤。','Hǎo, wǒ mǎi wǔ jīn.','Được, tôi mua năm cân.',{tags:['textbook'],next:'s4'})
        ],'Có thể mặc cả (đúng lời thoại Bài 8) hoặc đồng ý mua.',{formal:'Hỏi giá: …多少钱？',colloq:'太贵了 và …吧 (hai đồng rưỡi nhé) là cách mặc cả tự nhiên trong bài.'}),
        s3:N(L('你要几斤？','Nǐ yào jǐ jīn?','Bạn muốn mấy cân?'),[
          L('我买五斤。','Wǒ mǎi wǔ jīn.','Tôi mua năm cân.',{tags:['textbook'],next:'s4'}),
          L('五斤。','Wǔ jīn.','Năm cân.',{tags:['colloquial'],next:'s4'}),
          L('两斤。','Liǎng jīn.','Hai cân.',{tags:['textbook'],next:'s4'})
        ],'Nói số cân muốn mua.'),
        s4:N(L('还要别的吗？','Hái yào biéde ma?','Còn muốn gì nữa không?'),[
          L('橘子怎么卖？','Júzi zěnme mài?','Quýt bán thế nào?',{tags:['textbook'],next:'s5'}),
          L('不要了。','Bú yào le.','Không lấy nữa.',{tags:['colloquial'],next:'s6'}),
          L('不要。','Bú yào.','Không.',{tags:['colloquial'],next:'s6'})
        ],'Hỏi thêm quýt, hoặc thôi không lấy nữa.'),
        s5:N(L('两块。','Liǎng kuài.','Hai đồng.'),[
          L('要两斤。一共多少钱？','Yào liǎng jīn. Yígòng duōshao qián?','Lấy hai cân. Tổng cộng bao nhiêu tiền?',{tags:['textbook'],next:'s6'}),
          L('一共多少钱？','Yígòng duōshao qián?','Tổng cộng bao nhiêu tiền?',{tags:['textbook'],next:'s6'})
        ],'Lấy quýt và hỏi tổng tiền.'),
        s6:N(L('一共十六块五。你给十六块吧。','Yígòng shíliù kuài wǔ. Nǐ gěi shíliù kuài ba.','Tổng cộng mười sáu đồng năm. Bạn đưa mười sáu đồng vậy.'),[
          L('给你钱。','Gěi nǐ qián.','Tiền đây.',{tags:['textbook'],next:'end'}),
          L('谢谢！','Xièxie!','Cảm ơn!',{tags:['textbook'],next:'end'}),
          L('好，谢谢。','Hǎo, xièxie.','Được, cảm ơn.',{tags:['colloquial'],next:'end'})
        ],'Đưa tiền hoặc cảm ơn.')
      }
    },
    {
      id:'doi-tien', title:'Đổi tiền ở ngân hàng', title_zh:'我换人民币', level:3, src:'textbook', lesson:9, topic:'shopping',
      start:'s1',
      nodes:{
        s1:N(L('您换什么钱？','Nín huàn shénme qián?','Ngài đổi loại tiền gì?'),[
          L('我换人民币。','Wǒ huàn rénmínbì.','Tôi đổi nhân dân tệ.',{tags:['textbook'],next:'s2'}),
          L('换人民币。','Huàn rénmínbì.','Đổi nhân dân tệ.',{tags:['colloquial'],next:'s2'})
        ],'Nói loại tiền muốn đổi.'),
        s2:N(L('换多少？','Huàn duōshao?','Đổi bao nhiêu?'),[
          L('二百美元。','Èr bǎi měiyuán.','Hai trăm đô la Mỹ.',{tags:['textbook'],next:'s3'}),
          L('我换二百美元。','Wǒ huàn èr bǎi měiyuán.','Tôi đổi hai trăm đô.',{tags:['textbook'],next:'s3'})
        ],'Nói số tiền (theo bài: 200 đô).'),
        s3:N(L('先生，给您钱。请数数。','Xiānsheng, gěi nín qián. Qǐng shǔshu.','Ông ơi, tiền đây ạ. Xin hãy đếm lại.'),[
          L('对了。谢谢！','Duì le. Xièxie!','Đúng rồi. Cảm ơn!',{tags:['textbook'],next:'end'}),
          L('谢谢！','Xièxie!','Cảm ơn!',{tags:['textbook'],next:'end'}),
          L('谢谢您！','Xièxie nín!','Cảm ơn ngài!',{tags:['formal'],next:'end'})
        ],'Xác nhận đúng và cảm ơn.')
      }
    },
    {
      id:'hoi-duong', title:'Hỏi thầy có ở không', title_zh:'他住哪儿', level:3, src:'textbook', lesson:10, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('请问，这是办公室吗？','Qǐngwèn, zhè shì bàngōngshì ma?','Xin hỏi, đây có phải phòng làm việc không? — bạn đóng vai nhân viên.'),[
          L('是。你找谁？','Shì. Nǐ zhǎo shéi?','Phải. Anh tìm ai?',{tags:['textbook'],next:'s2'}),
          L('是。','Shì.','Phải.',{tags:['colloquial'],next:'s2'}),
          L('对。','Duì.','Đúng.',{tags:['textbook'],next:'s2'})
        ],'Xác nhận đây là văn phòng. Có thể hỏi lại “tìm ai?”.'),
        s2:N(L('王老师在吗？我是他的学生。','Wáng lǎoshī zài ma? Wǒ shì tā de xuésheng.','Thầy Vương có ở đây không? Tôi là học trò của thầy.'),[
          L('他不在。他在家呢。','Tā bú zài. Tā zài jiā ne.','Thầy không có ở đây. Thầy đang ở nhà.',{tags:['textbook','colloquial'],next:'end'}),
          L('他不在。','Tā bú zài.','Thầy không có ở đây.',{tags:['textbook'],next:'end'}),
          L('在。','Zài.','Có ở đây.',{tags:['colloquial'],next:'end'})
        ],'Nói thầy có ở hay không. Câu trong bài dùng 呢: 他在家呢。',{formal:'',colloq:'他在家呢 — 呢 làm câu nghe đang diễn ra, rất tự nhiên.'})
      }
    },
    {
      id:'cong-ty', title:'Hỏi về công ty', title_zh:'你们公司有多少职员', level:4, src:'textbook', lesson:15, topic:'work',
      start:'s1',
      nodes:{
        s1:N(L('你们是一家什么公司？','Nǐmen shì yì jiā shénme gōngsī?','Các vị là công ty gì?'),[
          L('是一家外贸公司。','Shì yì jiā wàimào gōngsī.','Là một công ty ngoại thương.',{tags:['textbook'],next:'s2'}),
          L('我们是一家外贸公司。','Wǒmen shì yì jiā wàimào gōngsī.','Chúng tôi là công ty ngoại thương.',{tags:['textbook'],next:'s2'})
        ],'Giới thiệu loại hình công ty (theo bài).'),
        s2:N(L('是一家大公司吗？','Shì yì jiā dà gōngsī ma?','Có phải công ty lớn không?'),[
          L('不大，是一家比较小的公司。','Bú dà, shì yì jiā bǐjiào xiǎo de gōngsī.','Không lớn, là một công ty tương đối nhỏ.',{tags:['textbook'],next:'s3'}),
          L('不大。','Bú dà.','Không lớn.',{tags:['colloquial'],next:'s3'}),
          L('是。','Shì.','Phải.',{tags:['colloquial'],next:'s3'})
        ],'Trả lời công ty lớn hay nhỏ.'),
        s3:N(L('有多少职员？','Yǒu duōshao zhíyuán?','Có bao nhiêu nhân viên?'),[
          L('大概有一百多个职员。','Dàgài yǒu yì bǎi duō ge zhíyuán.','Khoảng hơn một trăm nhân viên.',{tags:['textbook'],next:'end'}),
          L('有一百多个。','Yǒu yì bǎi duō ge.','Có hơn một trăm người.',{tags:['colloquial'],next:'end'})
        ],'Nói số nhân viên (theo bài).')
      }
    },

    /* ===== Bổ sung: Excel examples + từ nhà máy trong giáo trình phụ lục ===== */
    {
      id:'bao-loi-may', title:'Báo lỗi máy', title_zh:'机器坏了', level:3, src:'bosung', lesson:null, topic:'factory',
      note:'Câu lấy từ ví dụ Excel (这台机器坏了) và từ bổ sung nhà máy (机器、设备、零件、换零件、班长、车间).',
      start:'s1',
      nodes:{
        s1:N(L('车间的机器怎么样？','Chējiān de jīqì zěnmeyàng?','Máy ở phân xưởng thế nào?'),[
          L('这台机器坏了。','Zhè tái jīqì huài le.','Cái máy này bị hỏng rồi. (ví dụ Excel)',{tags:['bosung'],next:'s2'}),
          L('机器坏了。','Jīqì huài le.','Máy hỏng rồi.',{tags:['bosung','colloquial'],next:'s2'}),
          L('设备有问题。','Shèbèi yǒu wèntí.','Thiết bị có vấn đề.',{tags:['bosung'],next:'s2'}),
          L('机器有问题。','Jīqì yǒu wèntí.','Máy có vấn đề.',{tags:['bosung','colloquial'],next:'s2'})
        ],'Báo máy/thiết bị hỏng hoặc có vấn đề.',{formal:'Có thể nói đủ: 这台机器坏了 / 设备有问题.',colloq:'Nói ngắn 机器坏了 cũng rõ và tự nhiên.'}),
        s2:N(L('要换零件吗？','Yào huàn língjiàn ma?','Có cần đổi linh kiện không?'),[
          L('要换零件。','Yào huàn língjiàn.','Cần đổi linh kiện.',{tags:['bosung'],next:'s3'}),
          L('要。','Yào.','Cần.',{tags:['colloquial'],next:'s3'}),
          L('对。','Duì.','Đúng.',{tags:['textbook'],next:'s3'}),
          L('不要。','Bú yào.','Không cần.',{tags:['textbook'],next:'s3'})
        ],'Trả lời có cần đổi linh kiện không (từ bổ sung: 换零件).'),
        s3:N(L('好，我看一下。','Hǎo, wǒ kàn yíxià.','Được, tôi xem một chút.'),[
          L('谢谢！','Xièxie!','Cảm ơn!',{tags:['textbook'],next:'end'}),
          L('谢谢您！','Xièxie nín!','Cảm ơn ngài! (với ban trưởng)',{tags:['formal'],next:'end'}),
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'end'}),
          L('好吧。','Hǎo ba.','Được thôi.',{tags:['colloquial'],next:'end'})
        ],'Cảm ơn hoặc đồng ý. 看一下 = xem một chút (一下: Excel HSK 2).')
      }
    },
    {
      id:'hoi-ncc', title:'Hỏi công ty / linh kiện', title_zh:'请问，你们公司…', level:3, src:'bosung', lesson:null, topic:'factory',
      note:'Kết hợp câu hỏi công ty trong Bài 15 với từ bổ sung 零件、工厂.',
      start:'s1',
      nodes:{
        s1:N(L('请问，你们是一家什么公司？','Qǐngwèn, nǐmen shì yì jiā shénme gōngsī?','Xin hỏi, các vị là công ty gì?'),[
          L('是一家外贸公司。','Shì yì jiā wàimào gōngsī.','Là một công ty ngoại thương.',{tags:['textbook'],next:'s2'}),
          L('我们是一家工厂。','Wǒmen shì yì jiā gōngchǎng.','Chúng tôi là một nhà máy. (工厂: bổ sung)',{tags:['bosung'],next:'s2'})
        ],'Giới thiệu công ty hoặc nhà máy.'),
        s2:N(L('你们有零件吗？','Nǐmen yǒu língjiàn ma?','Các vị có linh kiện không?'),[
          L('有。','Yǒu.','Có.',{tags:['textbook'],next:'s3'}),
          L('有啊。','Yǒu a.','Có chứ. (有啊 — Bài 13)',{tags:['colloquial','textbook'],next:'s3'}),
          L('没有。','Méiyǒu.','Không có.',{tags:['bosung'],next:'end'})
        ],'Trả lời có linh kiện không. 有啊 là cách khẳng định tự nhiên trong Bài 13.'),
        s3:N(L('怎么卖？','Zěnme mài?','Bán thế nào? / Giá thế nào?'),[
          L('一共多少钱？','Yígòng duōshao qián?','Tổng cộng bao nhiêu tiền?',{tags:['textbook'],next:'end'}),
          L('多少钱？','Duōshao qián?','Bao nhiêu tiền?',{tags:['textbook','colloquial'],next:'end'}),
          L('不太贵。','Bú tài guì.','Không đắt lắm.',{tags:['textbook'],next:'end'}),
          L('很便宜。','Hěn piányi.','Rất rẻ. (便宜: bổ sung)',{tags:['bosung'],next:'end'})
        ],'Hỏi giá hoặc nói giá. 一共多少钱？ có trong Bài 8 và ví dụ Excel.')
      }
    },
    {
      id:'kiem-chat-luong', title:'Kiểm tra chất lượng', title_zh:'请检查质量', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 检查 (Excel HSK 2), 质量 (Excel HSK 4), 合格 (Excel HSK 3) và ví dụ “产品经过检查，完全合格。”',
      start:'s1',
      nodes:{
        s1:N(L('请检查质量。','Qǐng jiǎnchá zhìliàng.','Xin hãy kiểm tra chất lượng.'),[
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'s2'}),
          L('好的。','Hǎo de.','Được ạ.',{tags:['colloquial'],next:'s2'}),
          L('好吧。','Hǎo ba.','Được thôi.',{tags:['colloquial'],next:'s2'}),
          L('行。','Xíng.','Được, ổn.',{tags:['bosung','colloquial'],next:'s2'})
        ],'Đồng ý đi kiểm tra.',{formal:'Đáp ngắn 好 cũng lịch sự khi nhận việc.',colloq:'好的 / 好吧 / 行 (Excel HSK 1: được, ổn) nghe tự nhiên khi nhận việc.'}),
        s2:N(L('质量怎么样？合格吗？','Zhìliàng zěnmeyàng? Hégé ma?','Chất lượng thế nào? Có đạt không?'),[
          L('合格。','Hégé.','Đạt tiêu chuẩn.',{tags:['bosung'],next:'end'}),
          L('完全合格。','Wánquán hégé.','Hoàn toàn đạt chuẩn. (ví dụ Excel)',{tags:['bosung'],next:'end'}),
          L('产品经过检查，完全合格。','Chǎnpǐn jīngguò jiǎnchá, wánquán hégé.','Sản phẩm đã được kiểm tra, hoàn toàn đạt chuẩn.',{tags:['bosung','formal'],next:'end'}),
          L('有问题。','Yǒu wèntí.','Có vấn đề.',{tags:['bosung','colloquial'],next:'end'}),
          L('质量很好。','Zhìliàng hěn hǎo.','Chất lượng rất tốt.',{tags:['bosung'],next:'end'})
        ],'Báo kết quả kiểm tra.')
      }
    },
    {
      id:'hop-ca', title:'Họp ca', title_zh:'今天我们开会吧', level:3, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 开会 (Excel HSK 1), ví dụ “明天我们要开会。”, và từ bổ sung 加班、班长、车间、上班.',
      start:'s1',
      nodes:{
        s1:N(L('今天我们开会吧。','Jīntiān wǒmen kāihuì ba.','Hôm nay chúng ta họp ca nhé.'),[
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'s2'}),
          L('好吧。','Hǎo ba.','Được thôi.',{tags:['colloquial'],next:'s2'}),
          L('好的。','Hǎo de.','Được ạ.',{tags:['colloquial'],next:'s2'}),
          L('行。','Xíng.','Được.',{tags:['bosung','colloquial'],next:'s2'})
        ],'Đồng ý họp. 吧 ở cuối câu là lời đề nghị nhẹ.',{formal:'',colloq:'Đáp 好吧 / 好的 / 行 rất đúng giọng họp ca.'}),
        s2:N(L('今天忙吗？要加班吗？','Jīntiān máng ma? Yào jiābān ma?','Hôm nay bận không? Có phải tăng ca không?'),[
          L('很忙。','Hěn máng.','Rất bận.',{tags:['textbook'],next:'s3'}),
          L('不太忙。','Bú tài máng.','Không bận lắm.',{tags:['textbook'],next:'s3'}),
          L('要加班。','Yào jiābān.','Phải tăng ca.',{tags:['bosung'],next:'s3'}),
          L('今天加班。','Jīntiān jiābān.','Hôm nay tăng ca.',{tags:['bosung'],next:'s3'}),
          L('不加班。','Bù jiābān.','Không tăng ca.',{tags:['bosung'],next:'s3'})
        ],'Nói ca hôm nay bận/tăng ca hay không (加班: bổ sung).'),
        s3:N(L('好。明天我们要开会。','Hǎo. Míngtiān wǒmen yào kāihuì.','Được. Ngày mai chúng ta sẽ họp. (ví dụ Excel)'),[
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'end'}),
          L('明天见！','Míngtiān jiàn!','Ngày mai gặp lại!',{tags:['textbook'],next:'end'}),
          L('知道了。','Zhīdào le.','Biết rồi. (知道: Bài 10)',{tags:['textbook','colloquial'],next:'end'})
        ],'Xác nhận lịch họp ngày mai.')
      }
    },
    {
      id:'chao-ca', title:'Chào khi vào ca', title_zh:'上班了', level:2, src:'bosung', lesson:null, topic:'factory',
      note:'Từ bổ sung 上班、下班、加班、同事、班长 và câu chào trong giáo trình.',
      start:'s1',
      nodes:{
        s1:N(L('你忙吗？','Nǐ máng ma?','Bạn bận không?'),[
          L('很忙。我上班。','Hěn máng. Wǒ shàngbān.','Rất bận. Tôi đi vào ca.',{tags:['bosung'],next:'s2'}),
          L('我上班。','Wǒ shàngbān.','Tôi vào ca.',{tags:['bosung'],next:'s2'}),
          L('不太忙。','Bú tài máng.','Không bận lắm.',{tags:['textbook'],next:'s2'})
        ],'Nói bạn đang vào ca / bận hay không (上班: bổ sung).'),
        s2:N(L('同事呢？','Tóngshì ne?','Còn đồng nghiệp thì sao? (呢)'),[
          L('他也上班。','Tā yě shàngbān.','Anh ấy cũng vào ca.',{tags:['bosung'],next:'end'}),
          L('他们很忙。','Tāmen hěn máng.','Họ rất bận.',{tags:['textbook'],next:'end'}),
          L('在车间。','Zài chējiān.','Ở phân xưởng.',{tags:['bosung'],next:'end'})
        ],'Trả lời về đồng nghiệp. 呢 = “còn… thì sao?” (Bài 10).')
      }
    },
    {
      id:'hoi-gia-excel', title:'Hỏi giá (ví dụ Excel)', title_zh:'一共多少钱？', level:2, src:'bosung', lesson:null, topic:'shopping',
      note:'Câu ví dụ lấy trực tiếp từ tệp Excel HSK 1–2.',
      start:'s1',
      nodes:{
        s1:N(L('这双鞋多少钱？','Zhè shuāng xié duōshao qián?','Đôi giày này bao nhiêu tiền?'),[
          L('一共多少钱？','Yígòng duōshao qián?','Tổng cộng bao nhiêu tiền?',{tags:['bosung'],next:'s2'}),
          L('多少钱？','Duōshao qián?','Bao nhiêu tiền?',{tags:['textbook','colloquial'],next:'s2'}),
          L('太贵了。','Tài guì le.','Đắt quá.',{tags:['textbook'],next:'s2'})
        ],'Hỏi giá hoặc nhận xét đắt (câu Excel + Bài 8).'),
        s2:N(L('三块。','Sān kuài.','Ba đồng.'),[
          L('好，给你钱。','Hǎo, gěi nǐ qián.','Được, tiền đây.',{tags:['textbook'],next:'end'}),
          L('给你钱。','Gěi nǐ qián.','Tiền đây.',{tags:['textbook'],next:'end'}),
          L('太贵了。两块吧。','Tài guì le. Liǎng kuài ba.','Đắt quá. Hai đồng nhé.',{tags:['textbook','colloquial'],next:'end'})
        ],'Trả tiền hoặc mặc cả với 吧.')
      }
    }
  ];

  w.HN_SCENARIOS=S;
})(window);
